import { Component, input } from '@angular/core';

// Anel de compatibilidade: um círculo preenchido conforme a porcentagem.
// Uso: <app-anel [valor]="92" [tamanho]="56" />
@Component({
  selector: 'app-anel',
  template: `
    <div class="anel" [style.--p]="valor()" [style.width.px]="tamanho()" [style.height.px]="tamanho()">
      <span [style.font-size.px]="tamanho() * 0.28">{{ valor() }}<small>%</small></span>
    </div>
  `,
  styles: `
    :host { display: inline-flex; flex: none; }
    .anel {
      border-radius: 50%;
      display: grid; place-items: center;
      position: relative;
      /* conic-gradient pinta o círculo como um gráfico de pizza: turquesa até "p" por cento */
      background: conic-gradient(var(--turquesa) calc(var(--p) * 1%), rgba(16, 36, 43, .1) 0);
    }
    /* um círculo menor por cima, da cor do fundo, transforma a "pizza" em anel */
    .anel::before { content: ""; position: absolute; inset: 12%; border-radius: 50%; background: var(--superficie); }
    span { position: relative; font-weight: 800; }
    small { font-size: .6em; opacity: .7; }
  `
})
export class Anel {
  valor = input(0);
  tamanho = input(56);
}
