import { Component, inject, input, output } from '@angular/core';
import { Pet } from '../../models';
import { AvisoService } from '../../services/aviso.service';
import { PetService } from '../../services/pet.service';

// Cartão de um pet (usado em Início, Explorar e Favoritos).
// Uso: <app-card-pet [pet]="p" (abrir)="..." />
@Component({
  selector: 'app-card-pet',
  templateUrl: './card-pet.html',
  styleUrl: './card-pet.css'
})
export class CardPet {
  pet = input.required<Pet>();
  abrir = output();                 // avisa a tela que o cartão foi clicado

  petService = inject(PetService);
  aviso = inject(AvisoService);

  favoritar(evento: Event) {
    evento.stopPropagation();       // não deixa o clique no coração abrir o perfil
    this.petService.alternarFavorito(this.pet().id);
    this.aviso.mostrar(this.petService.ehFavorito(this.pet().id) ? `${this.pet().nome} foi para os favoritos` : 'Removido dos favoritos');
  }
}
