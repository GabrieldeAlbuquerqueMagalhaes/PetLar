import { Injectable, signal } from '@angular/core';

// Mensagem rápida que aparece embaixo da tela e some sozinha (em inglês chamam de "toast").
// Uso em qualquer tela:  this.aviso.mostrar('Pet salvo nos favoritos');
@Injectable({ providedIn: 'root' })
export class AvisoService {
  texto = signal('');
  temporizador = 0;   // número do "relógio" do setTimeout, para poder cancelar

  mostrar(texto: string) {
    this.texto.set(texto);
    clearTimeout(this.temporizador);                                  // se já tinha um aviso, troca por este
    this.temporizador = setTimeout(() => this.texto.set(''), 2800);   // some depois de 2,8 segundos
  }
}
