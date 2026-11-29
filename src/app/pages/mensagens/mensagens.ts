import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { AdocaoService } from '../../services/adocao.service';
import { AvisoService } from '../../services/aviso.service';
import { PetService } from '../../services/pet.service';
import { Denuncia } from '../../shared/denuncia/denuncia';

// Mensagens: lista de conversas + o chat.
// Só existe conversa depois que o responsável aceita a solicitação.
@Component({
  selector: 'app-mensagens',
  imports: [Denuncia],
  templateUrl: './mensagens.html',
  styleUrl: './mensagens.css'
})
export class Mensagens {
  adocao = inject(AdocaoService);
  petService = inject(PetService);
  aviso = inject(AvisoService);

  // no computador já abre a primeira conversa; no celular mostra a lista primeiro
  celular = window.innerWidth < 760;

  conversa = computed(() => {
    const lista = this.adocao.conversas();
    const escolhida = lista.find(c => c.id === this.adocao.conversaSelecionada());
    return escolhida ?? (this.celular ? undefined : lista[0]);
  });

  menuAberto = signal(false);       // menu dos 3 pontinhos (denunciar / bloquear)
  denunciaAberta = signal(false);
  encontroAberto = signal(false);   // janela de marcar encontro

  // campos da janela de encontro
  data = signal('');
  hora = signal('10:00');
  local = signal('Parque Villa-Lobos (entrada principal)');
  locais = ['Parque Villa-Lobos (entrada principal)', 'Sede da ONG / abrigo', 'Praça pública perto de você'];

  areaMensagens = viewChild<ElementRef>('area');

  constructor() {
    // toda vez que chega mensagem nova, rola o chat para o final
    effect(() => {
      this.conversa()?.mensagens.length;
      this.adocao.digitando();
      setTimeout(() => {
        const area = this.areaMensagens()?.nativeElement;
        if (area) area.scrollTop = area.scrollHeight;
      });
    });
  }

  abrir(id: string) {
    this.adocao.abrirConversa(id);
    this.menuAberto.set(false);
  }

  voltar() {
    this.adocao.conversaSelecionada.set('');
  }

  enviar(campo: HTMLInputElement) {
    const texto = campo.value.trim();
    if (!texto) return;
    this.adocao.enviarMensagem(this.conversa()!.id, texto);
    campo.value = '';
  }

  confirmarEncontro() {
    // a data vem do campo como "2026-11-21"; mostramos como "21/11"
    const [ano, mes, dia] = this.data().split('-');
    this.adocao.marcarEncontro(this.conversa()!.id, `${dia}/${mes}`, this.hora(), this.local());
    this.encontroAberto.set(false);
    this.aviso.mostrar('Proposta de encontro enviada');
  }

  bloquear() {
    this.adocao.bloquearConversa(this.conversa()!.id);
    this.menuAberto.set(false);
    this.aviso.mostrar(`${this.conversa()!.nome} foi bloqueado`);
  }

  ultimaMensagem(id: string) {
    const conversa = this.adocao.conversas().find(c => c.id === id)!;
    const ultima = conversa.mensagens[conversa.mensagens.length - 1];
    return ultima.encontro ? '📅 Proposta de encontro' : ultima.texto;
  }
}
