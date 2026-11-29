import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pet } from '../../models';
import { PetService } from '../../services/pet.service';
import { CardPet } from '../../shared/card-pet/card-pet';
import { PerfilPet } from '../../shared/perfil-pet/perfil-pet';
import { QueroConhecer } from '../../shared/quero-conhecer/quero-conhecer';

@Component({
  selector: 'app-favoritos',
  imports: [RouterLink, CardPet, PerfilPet, QueroConhecer],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.css'
})
export class Favoritos {
  petService = inject(PetService);

  petAberto = signal<Pet | null>(null);
  petQueroConhecer = signal<Pet | null>(null);

  queroConhecer(pet: Pet) {
    this.petAberto.set(null);
    this.petQueroConhecer.set(pet);
  }
}
