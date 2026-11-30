import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { IdentityService, validCpf } from '../../services/identity.service';
import { mensagemErro } from '../../services/firebase.service';
@Component({selector:'app-identificacao',imports:[RouterLink],template:`
<main class="pagina" style="max-width:700px;margin:auto;padding:24px"><section class="cartao" style="padding:24px">
<h1>Identificação da conta</h1>
<p>Você pode navegar e denunciar problemas sem informar CPF. Para publicar pets, iniciar uma conversa de adoção ou enviar mensagens, informe seu próprio CPF.</p>
<p>O CPF fica separado do perfil público. Somente você e a administração autorizada podem consultá-lo para identificação da conta e apuração de denúncias. Ele não aparece em anúncios ou conversas.</p>
<p>Conferir os dígitos do CPF não verifica a identidade nem comprova uma denúncia. O envio de uma denúncia não é um boletim de ocorrência.</p>
@if(identity.provided()) {
  <p>CPF informado: {{identity.masked()}}</p><p>Para corrigir o cadastro, solicite revisão pelo contato de privacidade.</p>
} @else {
  <label class="campo"><span>Nome completo</span><input class="entrada" #nameInput maxlength="200" autocomplete="name" [value]="nome()" (input)="nome.set(nameInput.value)"></label>
  <label class="campo"><span>CPF</span><input class="entrada" #cpfInput maxlength="14" inputmode="numeric" autocomplete="off" [value]="cpf()" (input)="cpf.set(cpfInput.value)" placeholder="000.000.000-00"></label>
  <label style="display:block;margin:20px 0"><input type="checkbox" [checked]="ciente()" (change)="ciente.set(!ciente())"> Li a finalidade acima e confirmo que os dados informados são meus.</label>
  <button class="botao" [disabled]="ocupado() || !ciente() || !valido() || nome().trim().length<3" (click)="salvar()">{{ocupado()?'Salvando…':'Salvar identificação'}}</button>
}
@if(erro()){<p role="alert">{{erro()}}</p>}
<button class="botao botao-claro" style="margin:12px" [disabled]="ocupado()" (click)="continuar()">{{identity.provided()?'Continuar':'Continuar sem CPF'}}</button>
<p><a routerLink="/privacidade">Privacidade, correção e exclusão de dados</a></p>
</section></main>`})
export class Identificacao {
  usuario=inject(UsuarioService);identity=inject(IdentityService);private router=inject(Router);
  cpf=signal('');nome=signal(this.usuario.nome());ciente=signal(false);ocupado=signal(false);erro=signal('');
  valido(){return validCpf(this.cpf());}
  constructor(){void this.usuario.preparar().then(()=>{if(!this.usuario.uid())void this.router.navigateByUrl('/entrar');else this.nome.set(this.usuario.nome());}).catch(error=>this.erro.set(mensagemErro(error)));}
  async salvar(){if(this.ocupado() || !this.ciente() || !this.valido())return;this.ocupado.set(true);this.erro.set('');
    try{await this.identity.salvar(this.cpf(),this.nome());this.cpf.set('');await this.router.navigateByUrl('/inicio');}
    catch(error){this.erro.set(mensagemErro(error));}finally{this.ocupado.set(false);}}
  continuar(){this.identity.pular();void this.router.navigateByUrl('/inicio');}
}
