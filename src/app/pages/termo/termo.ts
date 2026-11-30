import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { Acceptance, TermsService } from '../../services/terms.service';
import { TERMS_TEXT, TERMS_VERSION } from '../../services/terms-text';
import { mensagemErro } from '../../services/firebase.service';
@Component({ selector: 'app-termo', imports: [DatePipe, RouterLink], template: `
  <main class="pagina" style="max-width:820px;margin:auto;padding:24px">
    <section class="cartao" style="padding:24px">
      <h1>Termo de Responsabilidade e Compromisso de Adoção de Animais</h1>
      <p>Versão {{ version }}</p>
      <p>Este aceite registra o compromisso da sua conta. Não confirma uma adoção nem assina por outra pessoa.</p>
      @if (carregando()) { <p role="status">Carregando seu aceite…</p> }
      @if (erro()) { <p role="alert">{{ erro() }}</p><button class="botao" (click)="carregar()">Tentar novamente</button> }
      <p style="white-space:pre-wrap;line-height:1.8">{{ texto }}</p>
      <div class="aviso" style="display:block">
        <p><b>Nome da conta:</b> {{ recibo()?.name || usuario.nome() }}</p>
        <p><b>Data da aceitação:</b> {{ recibo() ? (recibo()!.acceptedAt.toDate() | date:'dd/MM/yyyy HH:mm:ss') : 'Registrada pelo sistema ao aceitar.' }}</p>
        <p>Adotante: Não se aplica neste momento.</p><p>Doador: Não se aplica neste momento.</p>
        <p>Animal: Não se aplica neste momento.</p>
      </div>
      @if (!carregando() && !erro()) {
        @if (recibo()) { <p>Aceite registrado.</p><a class="botao" routerLink="/inicio">Continuar para o app</a> }
        @else {
          <label style="display:block;margin:20px 0"><input type="checkbox" [checked]="concordo()" (change)="concordo.set(!concordo())" [disabled]="salvando()"> Li e concordo com o termo.</label>
          <button class="botao" [disabled]="!concordo() || salvando()" (click)="aceitar()">{{ salvando() ? 'Registrando…' : 'Aceitar e continuar' }}</button>
        }
      }
      <button class="botao botao-claro" style="margin:12px" [disabled]="salvando()" (click)="sair()">Sair</button>
    </section>
  </main>` })
export class Termo {
  usuario = inject(UsuarioService); private terms = inject(TermsService); private router = inject(Router);
  texto = TERMS_TEXT; version = TERMS_VERSION;
  concordo = signal(false); carregando = signal(true); salvando = signal(false);
  erro = signal(''); recibo = signal<Acceptance | null>(null);
  constructor() { void this.carregar(); }
  async carregar() {
    this.carregando.set(true); this.erro.set('');
    try {
      await this.usuario.preparar();
      if (!this.usuario.uid()) { await this.router.navigateByUrl('/entrar'); return; }
      this.recibo.set(await this.terms.consultar());
    } catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.carregando.set(false); }
  }
  async aceitar() {
    if (!this.concordo() || this.salvando()) return;
    this.salvando.set(true);
    try { this.recibo.set(await this.terms.aceitar()); }
    catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.salvando.set(false); }
  }
  async sair() {
    try { await this.usuario.sair(); await this.router.navigateByUrl('/entrar'); }
    catch (error) { this.erro.set(mensagemErro(error)); }
  }
}
