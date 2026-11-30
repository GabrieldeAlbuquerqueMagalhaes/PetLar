import { Injectable, inject } from '@angular/core';
import { doc, getDocFromServer, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { UsuarioService } from './usuario.service';
import { TERMS_VERSION } from './terms-text';
export interface Acceptance { name: string; acceptedAt: Timestamp; version: string; userId: string; }
@Injectable({ providedIn: 'root' })
export class TermsService {
  private firebase = inject(FirebaseService);
  private usuario = inject(UsuarioService);
  private reference() {
    if (!this.usuario.uid()) throw new Error('Entre na conta.');
    return doc(this.firebase.db, 'users', this.usuario.uid(), 'termsAcceptances', TERMS_VERSION);
  }
  async consultar(): Promise<Acceptance | null> {
    const record = await getDocFromServer(this.reference());
    if (!record.exists()) return null;
    const data = record.data();
    if (data['scope'] !== 'account' || data['userId'] !== this.usuario.uid() ||
        data['version'] !== TERMS_VERSION || !(data['acceptedAt'] instanceof Timestamp)) {
      throw new Error('Não foi possível confirmar o aceite.');
    }
    return data as Acceptance;
  }
  async aceitar() {
    const previous = await this.consultar();
    if (previous) return previous;
    await setDoc(this.reference(), { userId: this.usuario.uid(), name: this.usuario.nome(),
      version: TERMS_VERSION, scope: 'account', acceptedAt: serverTimestamp() });
    const saved = await this.consultar();
    if (!saved) throw new Error('Aceite ainda não confirmado.');
    return saved;
  }
}
