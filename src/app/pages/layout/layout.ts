import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdocaoService } from '../../services/adocao.service';
import { UsuarioService } from '../../services/usuario.service';
import { Logo } from '../../shared/logo/logo';

// Estrutura do app depois que a pessoa entra:
// barra lateral (computador), barra de baixo (celular) e o espaço onde cada tela aparece.
@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout {
  adocao = inject(AdocaoService);
  usuario = inject(UsuarioService);

  notificacoesAbertas = signal(false);
  notificacoesLidas = signal(false);

  // itens da barra lateral; "contador" é a bolinha vermelha
  menu = computed(() => [
    { rota: '/inicio', icone: 'home', nome: 'Início', contador: 0 },
    { rota: '/descobrir', icone: 'explore', nome: 'Descobrir', contador: 0 },
    { rota: '/explorar', icone: 'search', nome: 'Explorar', contador: 0 },
    { rota: '/favoritos', icone: 'favorite', nome: 'Favoritos', contador: 0 },
    { rota: '/solicitacoes', icone: 'assignment_turned_in', nome: 'Solicitações', contador: this.adocao.solicitacoesAtivas() },
    { rota: '/mensagens', icone: 'chat_bubble', nome: 'Mensagens', contador: this.adocao.mensagensNaoLidas() },
    { rota: '/responsavel', icone: 'volunteer_activism', nome: 'Área do responsável', contador: this.adocao.candidatosNovos() }
  ]);

  // barra de baixo do celular: só os 5 principais (como na documentação)
  abas = computed(() => [
    { rota: '/descobrir', icone: 'explore', nome: 'Descobrir', contador: 0 },
    { rota: '/solicitacoes', icone: 'assignment_turned_in', nome: 'Solicitações', contador: 0 },
    { rota: '/responsavel', icone: 'volunteer_activism', nome: 'Doar', contador: 0 },
    { rota: '/mensagens', icone: 'chat_bubble', nome: 'Mensagens', contador: this.adocao.mensagensNaoLidas() },
    { rota: '/perfil', icone: 'person', nome: 'Perfil', contador: 0 }
  ]);

  notificacoes = [
    { icone: 'favorite', titulo: 'Temos uma conexão!', texto: 'Carla aceitou sua solicitação para conhecer o Thor.', quando: '2 min' },
    { icone: 'chat_bubble', titulo: 'Nova mensagem', texto: 'Carla: “Quer marcar para conhecer ele no sábado?”', quando: '5 min' },
    { icone: 'assignment_turned_in', titulo: 'Nova solicitação para o Thor', texto: 'Ana enviou interesse · 91% compatível', quando: '1 h' },
    { icone: 'calendar_month', titulo: 'Encontro confirmado', texto: 'Quinta, 15h, no Abrigo Lar Feliz com a Luna', quando: 'ontem' }
  ];

  abrirNotificacoes() {
    this.notificacoesAbertas.set(true);
    this.notificacoesLidas.set(true);   // abriu, então a bolinha some
  }
}
