import { Injectable, signal } from '@angular/core';

// Dados de quem está usando o app.
// Com o back-end, isso vem do login.
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  nome = signal('Miguel');
  cidade = signal('São Paulo, SP');
  perfilCompleto = signal(72);   // quanto do questionário de compatibilidade já foi respondido (%)
}
