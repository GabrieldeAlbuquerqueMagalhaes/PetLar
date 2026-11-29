import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Pet } from '../../models';
import { AdocaoService } from '../../services/adocao.service';
import { AvisoService } from '../../services/aviso.service';
import { PetService } from '../../services/pet.service';
import { Anel } from '../anel/anel';
import { Denuncia } from '../denuncia/denuncia';
import { Fatores } from '../fatores/fatores';

// Painel com o perfil completo do pet.
// A tela que usa decide quando mostrar; este componente só avisa "fechar" ou "quero conhecer".
@Component({
  selector: 'app-perfil-pet',
  imports: [Anel, Fatores, Denuncia],
  templateUrl: './perfil-pet.html',
  styleUrl: './perfil-pet.css'
})
export class PerfilPet {
  pet = input.required<Pet>();
  fechar = output();
  queroConhecer = output();

  petService = inject(PetService);
  adocao = inject(AdocaoService);
  aviso = inject(AvisoService);

  responsavel = computed(() => this.petService.responsavel(this.pet()));
  denunciaAberta = signal(false);

  favoritar() {
    this.petService.alternarFavorito(this.pet().id);
    this.aviso.mostrar(this.petService.ehFavorito(this.pet().id) ? `${this.pet().nome} foi para os favoritos` : 'Removido dos favoritos');
  }

  compartilhar() {
    navigator.clipboard?.writeText(`${location.origin}/descobrir`);
    this.aviso.mostrar(`Link do perfil de ${this.pet().nome} copiado`);
  }

  // cor de cada resposta de saúde/convivência
  corDoValor(valor: string) {
    if (valor === 'sim') return 'sim';
    if (valor === 'não') return 'nao';
    if (valor === 'atenção') return 'atencao';
    return 'outro';
  }
}
