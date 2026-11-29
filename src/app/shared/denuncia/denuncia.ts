import { Component, inject, input, output, signal } from '@angular/core';
import { AvisoService } from '../../services/aviso.service';

// Janela de denúncia, usada no feed, no perfil do pet e no chat.
// Uso: <app-denuncia alvo="o anúncio da Mel" (fechar)="..." />
@Component({
  selector: 'app-denuncia',
  templateUrl: './denuncia.html',
  styleUrl: './denuncia.css'
})
export class Denuncia {
  alvo = input('');
  fechar = output();

  aviso = inject(AvisoService);

  motivos = ['Venda de animal', 'Maus-tratos', 'Informação falsa', 'Golpe ou fraude', 'Assédio', 'Perfil falso', 'Outro motivo'];
  motivo = signal('');

  enviar() {
    // número de protocolo de mentira, só para a demonstração
    const protocolo = Math.floor(1000 + Math.random() * 9000);
    this.aviso.mostrar(`Denúncia enviada · protocolo PL-${protocolo}`);
    this.fechar.emit();
  }
}
