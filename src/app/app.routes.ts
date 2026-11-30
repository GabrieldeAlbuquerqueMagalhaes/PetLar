import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';
import { Termo } from './pages/termo/termo';
import { Identificacao } from './pages/identificacao/identificacao';
import { Privacidade } from './pages/identificacao/privacidade';
import { PerfilPublico } from './pages/perfil-publico/perfil-publico';
import { CadastrarPet } from './pages/cadastrar-pet/cadastrar-pet';
import { Descobrir } from './pages/descobrir/descobrir';
import { Entrar } from './pages/entrar/entrar';
import { Explorar } from './pages/explorar/explorar';
import { Favoritos } from './pages/favoritos/favoritos';
import { Home } from './pages/home/home';
import { Inicio } from './pages/inicio/inicio';
import { Layout } from './pages/layout/layout';
import { Mensagens } from './pages/mensagens/mensagens';
import { Perfil } from './pages/perfil/perfil';
import { Questionario } from './pages/questionario/questionario';
import { Responsavel } from './pages/responsavel/responsavel';
import { Solicitacoes } from './pages/solicitacoes/solicitacoes';

// Mapa do site: cada endereço mostra uma tela.
export const routes: Routes = [
  // páginas sem a barra lateral
  { path: '', component: Inicio, title: 'Pet Lar · Adoção responsável' },
  { path: 'entrar', component: Entrar, title: 'Entrar · Pet Lar' },
  { path: 'termo', component: Termo, title: 'Termo · Pet Lar' },
  { path: 'identificacao', component: Identificacao, title: 'Identificação · Pet Lar' },
  { path: 'privacidade', component: Privacidade, title: 'Privacidade · Pet Lar' },

  // telas do app: todas ficam dentro do Layout (barra lateral + barra de baixo)
  {
    path: '',
    component: Layout,
    canActivateChild: [authGuard],
    children: [
      { path: 'inicio', component: Home, title: 'Início · Pet Lar' },
      { path: 'descobrir', component: Descobrir, title: 'Descobrir · Pet Lar' },
      { path: 'explorar', component: Explorar, title: 'Explorar · Pet Lar' },
      { path: 'favoritos', component: Favoritos, title: 'Favoritos · Pet Lar' },
      { path: 'solicitacoes', component: Solicitacoes, title: 'Solicitações · Pet Lar' },
      { path: 'mensagens', component: Mensagens, title: 'Mensagens · Pet Lar' },
      { path: 'responsavel', component: Responsavel, title: 'Área do responsável · Pet Lar' },
      { path: 'cadastrar-pet', component: CadastrarPet, title: 'Cadastrar pet · Pet Lar' },
      { path: 'questionario', component: Questionario, title: 'Questionário · Pet Lar' },
      { path: 'perfil', component: Perfil, title: 'Perfil · Pet Lar' }
      ,{ path: 'perfil/:uid', component: PerfilPublico, title: 'Perfil · Pet Lar' }
    ]
  },

  // qualquer endereço que não existe volta para a página inicial
  { path: '**', redirectTo: '' }
];
