import { Component, input, output } from '@angular/core';
import { Logo } from '../logo/logo';

// Tela de comemoração. Serve para dois momentos, só mudando os textos:
//  - "Temos uma conexão" (quando o responsável aceita)
//  - "Bem-vindo ao novo lar" (quando a adoção é concluída)
// Uso: <app-conexao foto2="..." texto="..." (fechar)="..." (continuar)="..." />
@Component({
  selector: 'app-conexao',
  imports: [Logo],
  templateUrl: './conexao.html',
  styleUrl: './conexao.css'
})
export class Conexao {
  foto1 = input('');                        // pessoa (se vazio, mostra a letra "M")
  foto2 = input('');                        // pet
  etiqueta = input('Conexão aprovada');
  titulo = input('Temos uma conexão');
  texto = input('');
  textoBotao = input('Abrir conversa');
  iconeBotao = input('chat_bubble');

  fechar = output();
  continuar = output();

  // posições das patinhas que sobem pela tela
  patinhas = [8, 18, 27, 36, 47, 58, 66, 75, 84, 93];
}
