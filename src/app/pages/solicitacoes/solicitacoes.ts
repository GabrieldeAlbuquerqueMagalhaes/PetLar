import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ETAPAS } from '../../models';
import { AdocaoService } from '../../services/adocao.service';
import { AvisoService } from '../../services/aviso.service';
import { PetService } from '../../services/pet.service';
import { Anel } from '../../shared/anel/anel';
import { Conexao } from '../../shared/conexao/conexao';

// Minhas solicitações + a linha do tempo da adoção, do interesse até o novo lar.
@Component({
  selector: 'app-solicitacoes',
  imports: [RouterLink, Anel, Conexao],
  templateUrl: './solicitacoes.html',
  styleUrl: './solicitacoes.css'
})
export class Solicitacoes {
  adocao = inject(AdocaoService);
  petService = inject(PetService);
  aviso = inject(AvisoService);
  router = inject(Router);
  etapas = ETAPAS;

  aba = signal<'ativas' | 'historico'>('ativas');
  selecionada = signal('');   // petId da solicitação aberta

  lista = computed(() => this.adocao.solicitacoes().filter(s =>
    this.aba() === 'ativas'
      ? s.status === 'analise' || s.status === 'aceita'
      : s.status === 'recusada' || s.status === 'concluida'
  ));

  // se nenhuma foi clicada, mostra a primeira da lista
  atual = computed(() => this.lista().find(s => s.petId === this.selecionada()) ?? this.lista()[0]);

  // janelas e telas de comemoração
  termoAberto = signal(false);
  concordoTermo = signal(false);
  conexaoAberta = signal(false);
  novoLarPetId = signal('');      // quando tem um id aqui, mostra "Bem-vindo ao novo lar"
  conversaCriada = '';

  compromissos = [
    'Dar alimentação adequada, água limpa e um lugar seguro para o pet.',
    'Levar ao veterinário quando precisar e manter as vacinas em dia.',
    'Não vender, não abandonar e não passar o pet para outra pessoa sem avisar o responsável.',
    'Aceitar que o responsável pergunte, nas primeiras semanas, como está a adaptação.'
  ];

  nomeDoStatus(status: string) {
    if (status === 'analise') return 'Em análise';
    if (status === 'aceita') return 'Conexão aprovada';
    if (status === 'concluida') return 'Adoção concluída';
    return 'Encerrada';
  }

  simularAceite(petId: string) {
    const pet = this.petService.buscar(petId);
    this.selecionada.set(petId);
    this.conversaCriada = this.adocao.simularAceite(petId, this.petService.responsavel(pet).nome, pet.nome);
    this.conexaoAberta.set(true);
  }

  confirmarEncontro(petId: string) {
    this.adocao.confirmarEncontro(petId);
    this.aviso.mostrar('Encontro confirmado! Agora falta o termo de adoção');
  }

  aceitarTermo(petId: string) {
    this.adocao.aceitarTermo(petId);
    this.termoAberto.set(false);
    this.concordoTermo.set(false);
    this.novoLarPetId.set(petId);
  }

  verHistorico() {
    this.selecionada.set(this.novoLarPetId());
    this.novoLarPetId.set('');
    this.aba.set('historico');
  }

  cancelar(petId: string) {
    this.adocao.cancelarSolicitacao(petId);
    this.aviso.mostrar('Solicitação cancelada');
  }

  abrirConversa(petId: string) {
    const conversa = this.adocao.conversas().find(c => c.petId === petId);
    this.irParaConversa(conversa?.id ?? '');
  }

  irParaConversa(id: string) {
    this.adocao.abrirConversa(id);
    this.router.navigateByUrl('/mensagens');
  }
}
