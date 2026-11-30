import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({selector:'app-solicitacoes', imports:[RouterLink], template:`<main class="pagina"><section class="cartao" style="padding:24px"><h1>Conversas sobre adoção</h1><p>Para conhecer um pet, abra seu anúncio e converse com o responsável. Você pode continuar a mesma conversa pelo site ou pelo celular.</p><a class="botao" routerLink="/mensagens">Abrir mensagens</a></section></main>`})
export class Solicitacoes {}
