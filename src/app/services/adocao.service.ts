import { Injectable, computed, signal } from '@angular/core';
import { Mensagem, Solicitacao } from '../models';
import { CANDIDATOS, CONVERSAS, SOLICITACOES } from './dados';

// Cuida da jornada de adoção: solicitações, candidatos e conversas.
// Regras importantes do projeto:
//  - "Quero conhecer" cria uma solicitação, nunca adota direto
//  - a conversa só existe depois que o responsável aceita
//  - a adoção só termina depois do encontro e do termo aceito
//
// As etapas (posição na lista ETAPAS):
//  0 Interesse · 1 Análise · 2 Conexão · 3 Conversa · 4 Encontro · 5 Termo · 6 Novo lar
@Injectable({ providedIn: 'root' })
export class AdocaoService {
  solicitacoes = signal(SOLICITACOES);
  candidatos = signal(CANDIDATOS);
  conversas = signal(CONVERSAS);
  digitando = signal('');            // id da conversa em que o outro lado está "digitando..."
  conversaSelecionada = signal('');  // qual conversa abrir quando for para a tela de Mensagens

  // números que aparecem no menu e no perfil
  solicitacoesAtivas = computed(() => this.solicitacoes().filter(s => s.status === 'analise' || s.status === 'aceita').length);
  adocoesConcluidas = computed(() => this.solicitacoes().filter(s => s.status === 'concluida').length);
  candidatosNovos = computed(() => this.candidatos().filter(c => c.status === 'analise').length);
  mensagensNaoLidas = computed(() => this.conversas().reduce((total, c) => total + c.naoLidas, 0));
  bloqueados = computed(() => this.conversas().filter(c => c.bloqueada).length);

  // ---------- lado de quem adota ----------

  jaPediu(petId: string) {
    return this.solicitacoes().some(s => s.petId === petId && s.status !== 'recusada');
  }

  enviarSolicitacao(petId: string) {
    const nova: Solicitacao = { petId, status: 'analise', etapa: 1, data: 'agora', proximoPasso: 'Aguardando o responsável analisar' };
    this.solicitacoes.set([nova, ...this.solicitacoes()]);
  }

  cancelarSolicitacao(petId: string) {
    this.atualizarSolicitacao(petId, { status: 'recusada', proximoPasso: 'Cancelada por você' });
  }

  // só para a demonstração: finge que o responsável aceitou
  simularAceite(petId: string, nomeResponsavel: string, nomePet: string) {
    this.atualizarSolicitacao(petId, { status: 'aceita', etapa: 3, proximoPasso: 'Combinar o encontro no chat' });
    return this.criarConversa('c-' + petId, petId, nomeResponsavel, undefined, [
      { de: 'sistema', texto: `${nomeResponsavel} aceitou sua solicitação para conhecer ${nomePet}. A conversa foi liberada.` },
      { de: 'outro', texto: `Oi, Miguel! Gostei muito das suas respostas. Vamos conversar sobre ${nomePet}?`, hora: this.horaAgora() }
    ]);
  }

  // depois do encontro, a pessoa confirma que ele aconteceu → vai para o termo
  confirmarEncontro(petId: string) {
    this.atualizarSolicitacao(petId, { etapa: 5, proximoPasso: 'Ler e aceitar o termo de adoção' });
  }

  // termo aceito → adoção concluída
  aceitarTermo(petId: string) {
    this.atualizarSolicitacao(petId, { etapa: 6, status: 'concluida', proximoPasso: 'Adoção concluída. Bem-vindo ao novo lar!' });
  }

  // ---------- lado do responsável ----------

  aceitarCandidato(id: string, nomePet: string) {
    const candidato = this.candidatos().find(c => c.id === id)!;
    this.candidatos.set(this.candidatos().map(c => (c.id === id ? { ...c, status: 'aceita' } : c)));
    return this.criarConversa('c-' + id, candidato.petId, candidato.nome, candidato.foto, [
      { de: 'sistema', texto: `Você aceitou ${candidato.nome} para conhecer ${nomePet}. A conversa foi liberada.` },
      { de: 'outro', texto: `Que alegria! Muito obrigada pela confiança. Quando posso conhecer ${nomePet}?`, hora: this.horaAgora() }
    ]);
  }

  recusarCandidato(id: string) {
    this.candidatos.set(this.candidatos().map(c => (c.id === id ? { ...c, status: 'recusada' } : c)));
  }

  // ---------- conversas ----------

  abrirConversa(id: string) {
    this.conversaSelecionada.set(id);
    this.marcarComoLida(id);
  }

  marcarComoLida(id: string) {
    this.conversas.set(this.conversas().map(c => (c.id === id ? { ...c, naoLidas: 0 } : c)));
  }

  enviarMensagem(id: string, texto: string) {
    this.adicionarMensagem(id, { de: 'eu', texto, hora: this.horaAgora() });
    this.responderDepois(id, 'Combinado! Qualquer dúvida é só mandar por aqui 😊');
  }

  marcarEncontro(id: string, data: string, hora: string, local: string) {
    this.adicionarMensagem(id, { de: 'eu', texto: `${data}, ${hora} · ${local}`, encontro: true, hora: this.horaAgora() });
    this.responderDepois(id, 'Perfeito, confirmado! Te vejo lá 🐾');
    this.conversas.set(this.conversas().map(c => (c.id === id ? { ...c, status: 'Encontro marcado' } : c)));

    // se for uma conversa minha (de quem adota), a solicitação avança para "Encontro"
    const conversa = this.conversas().find(c => c.id === id)!;
    const solicitacao = this.solicitacoes().find(s => s.petId === conversa.petId && s.status === 'aceita');
    if (solicitacao && solicitacao.etapa < 4) {
      this.atualizarSolicitacao(conversa.petId, { etapa: 4, proximoPasso: 'Encontro marcado: confirme depois que acontecer' });
    }
  }

  bloquearConversa(id: string) {
    this.conversas.set(this.conversas().map(c => (c.id === id ? { ...c, bloqueada: true, status: 'Bloqueada' } : c)));
  }

  // ---------- funções de apoio (só usadas aqui dentro) ----------

  // muda só alguns campos de uma solicitação, mantendo o resto igual
  private atualizarSolicitacao(petId: string, mudancas: Partial<Solicitacao>) {
    this.solicitacoes.set(this.solicitacoes().map(s => (s.petId === petId ? { ...s, ...mudancas } : s)));
  }

  // simula o outro lado respondendo depois de 2 segundos
  private responderDepois(id: string, texto: string) {
    setTimeout(() => this.digitando.set(id), 600);
    setTimeout(() => {
      this.digitando.set('');
      this.adicionarMensagem(id, { de: 'outro', texto, hora: this.horaAgora() });
    }, 2000);
  }

  private adicionarMensagem(id: string, mensagem: Mensagem) {
    this.conversas.set(this.conversas().map(c =>
      c.id === id ? { ...c, mensagens: [...c.mensagens, mensagem] } : c
    ));
  }

  private criarConversa(id: string, petId: string, nome: string, foto: string | undefined, mensagens: Mensagem[]) {
    if (!this.conversas().some(c => c.id === id)) {
      this.conversas.set([{ id, petId, nome, foto, naoLidas: 1, status: 'Conversa liberada', mensagens }, ...this.conversas()]);
    }
    return id;
  }

  private horaAgora() {
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
