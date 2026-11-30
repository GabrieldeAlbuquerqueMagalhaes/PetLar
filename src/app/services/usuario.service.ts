import { Injectable, computed, inject, signal } from '@angular/core';
import { GoogleAuthProvider, User, createUserWithEmailAndPassword, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { Resposta } from '../models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private firebase = inject(FirebaseService);
  user = signal<User | null>(null);
  nome = signal(''); cidade = signal(''); foto = signal('');
  perfilCompleto = signal(0);
  respostas = signal<Resposta[]>([]);
  perfil = signal<Record<string, any>>({});
  erroPerfil = signal(false);
  uid = computed(() => this.user()?.uid ?? '');
  private stop?: () => void;
  private preparedUid = '';
  private preparing?: Promise<void>;
  constructor() {
    onAuthStateChanged(this.firebase.auth, user => {
      this.stop?.(); this.preparedUid = ''; this.preparing = undefined;
      this.user.set(user); this.applyProfile(user, {}); this.erroPerfil.set(false);
      if (user) this.stop = onSnapshot(doc(this.firebase.db, 'users', user.uid), snapshot => {
        if (this.uid() === user.uid) this.applyProfile(user, snapshot.data() ?? {});
      }, () => this.erroPerfil.set(true));
    });
  }
  private applyProfile(user: User | null, data: Record<string, any>) {
    this.perfil.set(data);
    this.nome.set(data['name'] || user?.displayName || (user ? 'Usuário' : ''));
    this.cidade.set(data['city'] ?? ''); this.foto.set(data['photoUrl'] ?? user?.photoURL ?? '');
    this.respostas.set(Array.isArray(data['webQuestionnaire']) ? data['webQuestionnaire'] : []);
    this.perfilCompleto.set(Number(data['webProfileProgress'] ?? 0));
  }
  async preparar() {
    await this.firebase.auth.authStateReady();
    const user = this.firebase.auth.currentUser;
    if (!user) return;
    if (this.preparedUid === user.uid) return this.preparing;
    this.preparedUid = user.uid;
    this.preparing = this.ensureProfile(user).catch(error => { this.preparedUid = ''; throw error; });
    return this.preparing;
  }
  private async ensureProfile(user: User) {
    const ref = doc(this.firebase.db, 'users', user.uid);
    const snapshot = await getDoc(ref);
    const data = snapshot.data() ?? { name: user.displayName || 'Usuário', email: user.email || '',
      city: '', bio: '', housingType: 'Apartamento', photoUrl: user.photoURL || '' };
    if (!snapshot.exists()) await setDoc(ref, { ...data, updatedAt: serverTimestamp() });
    if (this.firebase.auth.currentUser?.uid !== user.uid) return;
    this.applyProfile(user, data);
    const batch = writeBatch(this.firebase.db);
    batch.set(doc(this.firebase.db, 'publicProfiles', user.uid),
      { name: data['name'], photoUrl: data['photoUrl'] ?? '' });
    await batch.commit();
  }
  async entrar(email: string, senha: string) {
    await signInWithEmailAndPassword(this.firebase.auth, email.trim(), senha); await this.preparar();
  }
  async criar(nome: string, email: string, senha: string) {
    const result = await createUserWithEmailAndPassword(this.firebase.auth, email.trim(), senha);
    await updateProfile(result.user, { displayName: nome.trim() }); await this.preparar();
  }
  async google() {
    const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(this.firebase.auth, provider); await this.preparar();
  }
  recuperar(email: string) { return sendPasswordResetEmail(this.firebase.auth, email.trim()); }
  sair() { return signOut(this.firebase.auth); }
  async salvarPerfil(name: string, city: string, photoUrl = this.foto()) {
    if (!this.uid() || !name.trim()) throw new Error('Informe seu nome.');
    const batch = writeBatch(this.firebase.db);
    batch.set(doc(this.firebase.db, 'users', this.uid()),
      { name: name.trim(), city: city.trim(), photoUrl, updatedAt: serverTimestamp() }, { merge: true });
    batch.set(doc(this.firebase.db, 'publicProfiles', this.uid()), { name: name.trim(), photoUrl });
    await batch.commit();
  }
  async salvarRespostas(respostas: Resposta[], porcentagem: number) {
    await setDoc(doc(this.firebase.db, 'users', this.uid()),
      { webQuestionnaire: respostas, webProfileProgress: porcentagem }, { merge: true });
  }
}
