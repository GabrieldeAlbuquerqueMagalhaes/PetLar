import { Injectable, computed, signal } from '@angular/core';
import { Pet } from '../models';
import { PETS, RESPONSAVEIS } from './dados';

// Cuida dos pets e dos favoritos.
// Futuramente: trocar os dados fixos por chamadas à API (HttpClient).
@Injectable({ providedIn: 'root' })
export class PetService {
  pets = PETS;
  favoritos = signal<string[]>(['luna', 'simba']);   // ids dos pets favoritados
  cadastrados = signal<{ nome: string; especie: string }[]>([]);   // pets enviados pelo "Cadastrar pet"

  listaFavoritos = computed(() => this.pets.filter(p => this.favoritos().includes(p.id)));

  buscar(id: string) {
    return this.pets.find(p => p.id === id)!;
  }

  responsavel(pet: Pet) {
    return RESPONSAVEIS.find(r => r.id === pet.responsavelId)!;
  }

  ehFavorito(id: string) {
    return this.favoritos().includes(id);
  }

  alternarFavorito(id: string) {
    if (this.ehFavorito(id)) {
      this.favoritos.set(this.favoritos().filter(f => f !== id));
    } else {
      this.favoritos.set([...this.favoritos(), id]);
    }
  }

  cadastrar(nome: string, especie: string) {
    this.cadastrados.set([...this.cadastrados(), { nome, especie }]);
  }

  // monta o endereço da foto no Unsplash
  foto(codigo: string, largura = 700) {
    return `https://images.unsplash.com/photo-${codigo}?auto=format&fit=crop&w=${largura}&q=72`;
  }
}
