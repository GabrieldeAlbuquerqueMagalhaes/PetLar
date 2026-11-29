import { Component, input } from '@angular/core';
import { Fator } from '../../models';

// Lista que explica a compatibilidade: cada fator é "compatível", "atenção" ou "conversar".
@Component({
  selector: 'app-fatores',
  template: `
    @for (f of fatores(); track f.nome) {
      <div class="fator" [class]="f.nivel">
        <span class="icone bolinha">{{ icones[f.nivel] }}</span>
        <div>
          <b>{{ f.nome }}</b>
          <small>{{ f.texto }}</small>
        </div>
        <em>{{ nomes[f.nivel] }}</em>
      </div>
    }
  `,
  styles: `
    :host { display: grid; gap: 4px; }
    .fator { display: flex; align-items: center; gap: 12px; padding: 10px 4px; }
    .bolinha { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; font-size: 20px; }
    b { display: block; font-size: 14.5px; }
    small { font-size: 13px; color: var(--texto-2); line-height: 1.35; }
    em { margin-left: auto; font-style: normal; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 99px; white-space: nowrap; }
    .ok .bolinha, .ok em { background: rgba(25, 191, 183, .16); color: var(--destaque); }
    .atencao .bolinha, .atencao em { background: rgba(242, 177, 63, .2); color: #7f5205; }
    .conversar .bolinha, .conversar em { background: rgba(111, 127, 214, .15); color: #4b5ab8; }
  `
})
export class Fatores {
  fatores = input.required<Fator[]>();

  nomes = { ok: 'Compatível', atencao: 'Atenção', conversar: 'Conversar' };
  icones = { ok: 'check', atencao: 'priority_high', conversar: 'chat_bubble' };
}
