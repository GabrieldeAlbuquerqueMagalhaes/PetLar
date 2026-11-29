import { Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  templateUrl: './logo.html',
  styleUrl: './logo.css'
})
export class Logo {
  tamanho = input(40);       // tamanho do gato, em pixels (se ninguém disser nada, usa 40)
  comNome = input(false);    // mostrar o texto "Pet Lar" do lado? (se ninguém disser nada, não mostra)
}