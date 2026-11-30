import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { arrayRemove, arrayUnion, collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { Pet, Responsavel } from '../models';
import { FirebaseService, mensagemErro } from './firebase.service';
import { UsuarioService } from './usuario.service';
import { AvisoService } from './aviso.service';
import { fromMobilePet } from './mobile-schema';
import { IdentityService } from './identity.service';

@Injectable({ providedIn: 'root' })
export class PetService {
  private identity = inject(IdentityService);
  private firebase = inject(FirebaseService);
  private usuario = inject(UsuarioService);
  private aviso = inject(AvisoService);
  readonly todos = signal<Pet[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal('');
  private pending = new Set<string>();
  get pets() { return this.todos().filter(p => !p.isAdopted); }
  favoritos = computed<string[]>(() => this.usuario.perfil()['favoritePetIds'] ?? []);
  cadastrados = computed(() => this.todos().filter(p => p.responsavelId === this.usuario.uid()));
  listaFavoritos = computed(() => this.todos().filter(p => this.favoritos().includes(p.id)));
  constructor() {
    effect(onCleanup => {
      const uid = this.usuario.uid();
      this.todos.set([]); this.erro.set(''); this.carregando.set(!!uid);
      if (!uid) return;
      const stop = onSnapshot(collection(this.firebase.db, 'pets'), snapshot => {
        if (this.usuario.uid() !== uid) return;
        this.todos.set(snapshot.docs.map(d => fromMobilePet(d.id, d.data())));
        this.carregando.set(false);
      }, error => { this.erro.set(mensagemErro(error)); this.carregando.set(false); });
      onCleanup(stop);
    });
  }
  buscar(id: string) { return this.todos().find(p => p.id === id); }
  responsavel(pet?: Pet): Responsavel {
    return { id: pet?.responsavelId ?? '', nome: pet?.responsavelNome || 'Responsável',
      tipo: pet?.isOrganization ? 'ONG' : 'Pessoa física', verificado: false,
      adocoes: this.todos().filter(p => p.responsavelId === pet?.responsavelId && p.isAdopted).length };
  }
  ehFavorito(id: string) { return this.favoritos().includes(id); }
  async alternarFavorito(id: string) {
    if (!this.usuario.uid() || this.pending.has(id)) return;
    this.pending.add(id);
    const removing = this.ehFavorito(id);
    try {
      await setDoc(doc(this.firebase.db, 'users', this.usuario.uid()),
        { favoritePetIds: removing ? arrayRemove(id) : arrayUnion(id) }, { merge: true });
      this.aviso.mostrar(removing ? 'Removido dos favoritos' : 'Pet salvo nos favoritos');
    } catch (error) { this.aviso.mostrar(mensagemErro(error)); }
    finally { this.pending.delete(id); }
  }
  async cadastrar(data: Record<string, unknown>, id: string) {
    await this.identity.exigir();
    const uid = this.usuario.uid();
    if (!uid) throw new Error('Entre na conta.');
    await setDoc(doc(this.firebase.db, 'pets', id), { ...data, ownerId: uid,
      ownerName: this.usuario.nome(), createdAt: serverTimestamp(), isAdopted: false });
  }
  async marcarAdotado(pet: Pet, adopted: boolean) {
    if (pet.responsavelId !== this.usuario.uid()) return;
    try { await this.identity.exigir(); await updateDoc(doc(this.firebase.db, 'pets', pet.id), { isAdopted: adopted }); }
    catch (error) { this.aviso.mostrar(mensagemErro(error)); }
  }
  foto(url?: string, largura = 700) {
    if (!url) return 'paw.svg';
    if (/^https:\/\//i.test(url)) return url;
    if (/^[0-9]{13}-[a-z0-9]+$/.test(url)) return 'https://images.unsplash.com/photo-' + url + '?auto=format&fit=crop&w=' + largura;
    return 'paw.svg';
  }
}
