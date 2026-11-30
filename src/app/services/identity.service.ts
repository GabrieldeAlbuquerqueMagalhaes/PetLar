import { Injectable, effect, inject, signal } from '@angular/core';
import { doc, getDocFromServer, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { UsuarioService } from './usuario.service';

export const IDENTITY_NOTICE_VERSION = '2026-11-29';
export function normalizeCpf(value: string) { return value.replace(/[.\-\s]/g, ''); }
export function validCpf(input: string): boolean {
  const value = normalizeCpf(input);
  if (!/^\d{11}$/.test(value) || /^(\d)\1{10}$/.test(value)) return false;
  const digits = [...value].map(Number);
  for (const length of [9, 10]) {
    const sum = digits.slice(0, length).reduce((total, d, i) => total + d * (length + 1 - i), 0);
    const check = (sum * 10) % 11 % 10;
    if (check !== digits[length]) return false;
  }
  return true;
}

@Injectable({providedIn:'root'})
export class IdentityService {
  private firebase=inject(FirebaseService); private usuario=inject(UsuarioService);
  provided=signal(false); error=signal(false); masked=signal('');
  private promptedUid='';
  constructor() {
    effect(onCleanup => {
      const uid=this.usuario.uid(); this.provided.set(false);this.masked.set('');this.error.set(false);
      if(!uid) {this.promptedUid='';return;}
      const stop=onSnapshot(doc(this.firebase.db,'privateIdentities',uid),snapshot=>{
        if(this.usuario.uid()!==uid)return;
        const cpf=snapshot.data()?.['cpf'];
        this.provided.set(snapshot.exists());
        this.masked.set(typeof cpf==='string' ? '***.***.***-'+cpf.slice(-2) : '');
      },()=>this.error.set(true));onCleanup(stop);
    });
  }
  async temCpf() {
    if(!this.usuario.uid())return false;
    const snapshot=await getDocFromServer(doc(this.firebase.db,'privateIdentities',this.usuario.uid()));
    return snapshot.exists();
  }
  async precisaApresentar() {
    if(this.promptedUid===this.usuario.uid())return false;
    return !(await this.temCpf());
  }
  pular() { this.promptedUid=this.usuario.uid(); }
  async exigir() {
    if (!(await this.temCpf())) {
      throw Object.assign(new Error('Informe seu CPF na identificação do perfil para continuar.'), {code:'identity/required'});
    }
  }
  async salvar(cpf:string, fullName:string) {
    const value=normalizeCpf(cpf);
    if(!validCpf(value) || fullName.trim().length<3)throw new Error('Confira seu nome e CPF.');
    const ref=doc(this.firebase.db,'privateIdentities',this.usuario.uid());
    const old=await getDocFromServer(ref);
    if(old.exists())throw new Error('Já existe um CPF informado para esta conta.');
    await setDoc(ref,{cpf:value,fullName:fullName.trim(),userId:this.usuario.uid(),
      noticeVersion:IDENTITY_NOTICE_VERSION,acknowledgedAt:serverTimestamp(),createdAt:serverTimestamp()});
    this.provided.set(true);this.pular();
  }
}
