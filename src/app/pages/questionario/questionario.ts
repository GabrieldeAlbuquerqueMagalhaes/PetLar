import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AvisoService } from '../../services/aviso.service';
import { UsuarioService } from '../../services/usuario.service';

// Questionário de compatibilidade: as respostas ajudam a calcular a % de cada pet
// e são o que o responsável recebe quando a pessoa clica em "Quero conhecer".
@Component({
  selector: 'app-questionario',
  templateUrl: './questionario.html',
  styleUrl: './questionario.css'
})
export class Questionario {
  router = inject(Router);
  aviso = inject(AvisoService);
  usuario = inject(UsuarioService);

  // cada pergunta guarda a própria resposta num signal ('' = ainda não respondeu)
  perguntas = [
    { grupo: 'Moradia', pergunta: 'Onde você mora?', opcoes: ['Casa', 'Apartamento'], resposta: signal('') },
    { grupo: 'Moradia', pergunta: 'As janelas têm tela de proteção?', opcoes: ['Sim', 'Não', 'Vou colocar'], resposta: signal('') },
    { grupo: 'Pessoas da casa', pergunta: 'Quantas pessoas moram com você?', opcoes: ['Moro só', '2 pessoas', '3 ou mais'], resposta: signal('') },
    { grupo: 'Pessoas da casa', pergunta: 'Tem crianças em casa?', opcoes: ['Não', 'Sim, pequenas', 'Sim, maiores de 8 anos'], resposta: signal('') },
    { grupo: 'Rotina', pergunta: 'Quanto tempo o pet ficaria sozinho por dia?', opcoes: ['Até 4h', '4h a 8h', 'Mais de 8h'], resposta: signal('') },
    { grupo: 'Rotina', pergunta: 'Já tem outros animais?', opcoes: ['Não', 'Cachorro', 'Gato', 'Os dois'], resposta: signal('') },
    { grupo: 'Experiência', pergunta: 'Já teve pets antes?', opcoes: ['Nunca', 'Já tive cães', 'Já tive gatos', 'Já tive os dois'], resposta: signal('') },
    { grupo: 'Experiência', pergunta: 'Que energia combina com sua casa?', opcoes: ['Tranquila', 'Equilibrada', 'Bem agitada'], resposta: signal('') }
  ];

  // porcentagem respondida: recalcula sozinha a cada clique
  respondidas = computed(() => this.perguntas.filter(p => p.resposta() !== '').length);
  porcentagem = computed(() => Math.round((this.respondidas() / this.perguntas.length) * 100));

  async salvar() {
    try {
      await this.usuario.salvarRespostas(this.perguntas.map(p=>({pergunta:p.pergunta,resposta:p.resposta()})),this.porcentagem());
      this.aviso.mostrar('Respostas salvas no seu perfil privado.');
      await this.router.navigateByUrl('/perfil');
    } catch { this.aviso.mostrar('Não foi possível salvar. Tente novamente.'); }
  }
}