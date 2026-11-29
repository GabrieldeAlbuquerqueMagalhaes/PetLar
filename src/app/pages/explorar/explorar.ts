import { Component, computed, inject, signal } from '@angular/core';
import { Pet } from '../../models';
import { PetService } from '../../services/pet.service';
import { CardPet } from '../../shared/card-pet/card-pet';
import { PerfilPet } from '../../shared/perfil-pet/perfil-pet';
import { QueroConhecer } from '../../shared/quero-conhecer/quero-conhecer';

// Explorar: busca e filtros, para quem já sabe o que procura.
@Component({
  selector: 'app-explorar',
  imports: [CardPet, PerfilPet, QueroConhecer],
  templateUrl: './explorar.html',
  styleUrl: './explorar.css'
})
export class Explorar {
  petService = inject(PetService);

  busca = signal('');
  filtro = signal('todos');
  filtros = [
    { id: 'todos', nome: 'Todos' },
    { id: 'caes', nome: 'Cães' },
    { id: 'gatos', nome: 'Gatos' },
    { id: 'filhotes', nome: 'Filhotes' },
    { id: 'idosos', nome: 'Idosos' },
    { id: 'novos', nome: 'Recém-chegados' }
  ];

  ordem = signal('compatibilidade');

  // a lista de resultados é recalculada sozinha quando a busca, o filtro ou a ordem mudam
  resultados = computed(() => {
    const texto = this.busca().toLowerCase();
    const filtrados = this.petService.pets.filter(pet => {
      if (this.filtro() === 'caes' && pet.especie !== 'Cão') return false;
      if (this.filtro() === 'gatos' && pet.especie !== 'Gato') return false;
      if (this.filtro() === 'filhotes' && pet.fase !== 'filhote') return false;
      if (this.filtro() === 'idosos' && pet.fase !== 'idoso') return false;
      if (this.filtro() === 'novos' && !pet.novo) return false;
      const ondeProcurar = `${pet.nome} ${pet.especie} ${pet.raca} ${pet.bairro} ${pet.caracteristicas.join(' ')}`.toLowerCase();
      return ondeProcurar.includes(texto);
    });

    // ordena: maior compatibilidade primeiro, ou o mais perto primeiro
    if (this.ordem() === 'perto') {
      return filtrados.sort((a, b) => this.km(a) - this.km(b));
    }
    return filtrados.sort((a, b) => b.compatibilidade - a.compatibilidade);
  });

  // "2,4 km" → 2.4 (para conseguir comparar as distâncias)
  km(pet: Pet) {
    return parseFloat(pet.distancia.replace(',', '.'));
  }

  petAberto = signal<Pet | null>(null);
  petQueroConhecer = signal<Pet | null>(null);

  queroConhecer(pet: Pet) {
    this.petAberto.set(null);
    this.petQueroConhecer.set(pet);
  }

  limpar() {
    this.busca.set('');
    this.filtro.set('todos');
  }
}
