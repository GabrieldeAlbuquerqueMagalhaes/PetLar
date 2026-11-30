import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { collection, doc, getDocs, increment, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, where, writeBatch, FieldPath } from 'firebase/firestore';
import { Candidato, Conversa, Mensagem, Pet, Solicitacao } from '../models';
import { FirebaseService, mensagemErro } from './firebase.service';
import { UsuarioService } from './usuario.service';
import { AvisoService } from './aviso.service';
import { PetService } from './pet.service';
import { conversationId } from './mobile-schema';
import { IdentityService } from './identity.service';

type Room = { id: string; memberIds: string[]; memberNames: Record<string,string>; petId: string;
  petName: string; unreadCounts?: Record<string,number>; lastMessage?: Record<string,any>; };
@Injectable({ providedIn: 'root' })
export class AdocaoService {
  private identity = inject(IdentityService);
  private firebase = inject(FirebaseService); private usuario = inject(UsuarioService);
  private aviso = inject(AvisoService); private pets = inject(PetService);
  private rooms = signal<Room[]>([]);
  private messages = signal<Record<string, Record<string,any>[]>>({});
  erro = signal(''); carregando = signal(false); enviando = signal(false);
  solicitacoes = signal<Solicitacao[]>([]); candidatos = signal<Candidato[]>([]);
  digitando = signal(''); conversaSelecionada = signal('');
  solicitacoesAtivas = computed(() => 0); candidatosNovos = computed(() => 0); bloqueados = computed(() => 0);
  adocoesConcluidas = computed(() => this.pets.cadastrados().filter(p => p.isAdopted).length);
  private groups = computed(() => {
    const groups = new Map<string,Room[]>();
    for (const room of this.rooms()) {
      const key = [...room.memberIds].sort().join('|');
      groups.set(key, [...(groups.get(key) ?? []), room].sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    }
    return [...groups.values()];
  });
  conversas = computed<Conversa[]>(() => this.groups().map(group => {
    const first = group[0]; const uid = this.usuario.uid();
    const other = first.memberIds.find(id => id !== uid) ?? '';
    const history = group.flatMap(room => this.messages()[room.id] ?? []);
    const latest = group.map(r => r.lastMessage).filter(Boolean).sort((a,b) => this.time(a) - this.time(b)).at(-1);
    const entries = history.length ? history.sort((a,b) => this.time(a) - this.time(b)) : latest ? [latest] : [];
    return { id: first.id, petId: first.petId, nome: first.memberNames?.[other] || 'Conversa',
      naoLidas: group.reduce((sum,r) => sum + (r.unreadCounts?.[uid] ?? 0), 0), status: '',
      mensagens: entries.map(m => this.message(m, uid)) };
  }));
  mensagensNaoLidas = computed(() => this.conversas().reduce((sum,c) => sum + c.naoLidas, 0));
  private selectedIds = computed(() => (this.groups().find(g => g[0].id === this.conversaSelecionada()) ?? []).map(r => r.id).join('|'));
  constructor() {
    effect(onCleanup => {
      const uid = this.usuario.uid(); this.rooms.set([]); this.messages.set({}); this.conversaSelecionada.set('');
      this.erro.set(''); this.carregando.set(!!uid);
      if (!uid) return;
      const stop = onSnapshot(query(collection(this.firebase.db, 'conversations'), where('memberIds', 'array-contains', uid)), snapshot => {
        if (this.usuario.uid() !== uid) return;
        this.rooms.set(snapshot.docs.map(d => ({ ...d.data(), id: d.id }) as Room)); this.carregando.set(false);
      }, error => { this.erro.set(mensagemErro(error)); this.carregando.set(false); });
      onCleanup(stop);
    });
    effect(onCleanup => {
      const uid = this.usuario.uid(); const ids = this.selectedIds().split('|').filter(Boolean);
      this.messages.set({});
      if (!uid || !ids.length) return;
      const stops = ids.map(id => onSnapshot(query(collection(this.firebase.db, 'conversations', id, 'messages'),
        orderBy('timestamp', 'desc'), limit(100)), snapshot => {
        if (this.usuario.uid() !== uid) return;
        this.messages.update(all => ({...all, [id]: snapshot.docs.map(d => d.data())}));
      }, error => this.erro.set(mensagemErro(error))));
      onCleanup(() => stops.forEach(stop => stop()));
    });
    effect(() => {
      const selected = this.conversaSelecionada();
      const unread = this.conversas().find(c => c.id === selected)?.naoLidas ?? 0;
      if (selected && unread) void this.marcarComoLida(selected);
    });
  }
  private time(data?: Record<string,any>) { return data?.['timestamp']?.toMillis?.() ?? 0; }
  private message(data: Record<string,any>, uid: string): Mensagem {
    return { de: data['senderId'] === uid ? 'eu' : 'outro', texto: data['text'] ?? '',
      hora: data['timestamp']?.toDate?.().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'}) ?? 'Enviando…' };
  }
  jaPediu(_petId: string) { return false; }
  async conversar(pet: Pet) {
    await this.identity.exigir();
    const uid = this.usuario.uid();
    if (!uid || !pet.responsavelId || pet.responsavelId === uid) throw new Error('Este anúncio pertence à sua conta.');
    const matches = await getDocs(query(collection(this.firebase.db, 'conversations'), where('memberIds', 'array-contains', uid)));
    const existing = matches.docs.filter(d => d.data()['memberIds']?.includes(pet.responsavelId)).sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    const id = existing[0]?.id ?? conversationId(uid, pet.responsavelId);
    if (!existing.length) await setDoc(doc(this.firebase.db, 'conversations', id), {
      memberIds: [uid, pet.responsavelId].sort(), memberNames: { [uid]: this.usuario.nome(), [pet.responsavelId]: pet.responsavelNome || 'Responsável' },
      petId: pet.id, petName: pet.nome,
    }, { merge: true });
    this.abrirConversa(id); return id;
  }
  abrirConversa(id: string) { this.conversaSelecionada.set(id); }
  async marcarComoLida(id: string) {
    const uid = this.usuario.uid();
    const group = this.groups().find(g => g[0].id === id) ?? [];
    try {
      const batch = writeBatch(this.firebase.db);
      for (const room of group) if (room.unreadCounts?.[uid]) batch.update(doc(this.firebase.db, 'conversations', room.id), new FieldPath('unreadCounts', uid), 0);
      await batch.commit();
    } catch (error) { this.erro.set(mensagemErro(error)); }
  }
  async enviarMensagem(id: string, texto: string): Promise<boolean> {
    const uid = this.usuario.uid(); const text = texto.trim(); const room = this.rooms().find(r => r.id === id);
    if (this.enviando() || !uid || !room || !text || text.length > 4000) return false;
    this.enviando.set(true); this.erro.set('');
    try {
      await this.identity.exigir();
      const other = room.memberIds.find(member => member !== uid)!;
      const ref = doc(this.firebase.db, 'conversations', id);
      const message = doc(collection(ref, 'messages'));
      const data = { id: message.id, senderId: uid, senderName: this.usuario.nome(), text, timestamp: serverTimestamp() };
      const batch = writeBatch(this.firebase.db); batch.set(message, data);
      batch.update(ref, 'lastMessage', data, 'updatedAt', serverTimestamp(),
        new FieldPath('unreadCounts', uid), 0, new FieldPath('unreadCounts', other), increment(1));
      await batch.commit(); return true;
    } catch (error) { this.erro.set(mensagemErro(error)); this.aviso.mostrar(this.erro()); return false; }
    finally { this.enviando.set(false); }
  }
  marcarEncontro(id: string, data: string, hora: string, local: string) {
    return this.enviarMensagem(id, `Proposta de encontro: ${data}, ${hora} · ${local}`);
  }
  outroUsuario(id: string) {
    return this.rooms().find(r=>r.id===id)?.memberIds.find(uid=>uid!==this.usuario.uid()) ?? '';
  }
}
