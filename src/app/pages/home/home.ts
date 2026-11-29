import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ETAPAS, Pet } from '../../models';
import { AdocaoService } from '../../services/adocao.service';
import { PetService } from '../../services/pet.service';
import { UsuarioService } from '../../services/usuario.service';
import { Anel } from '../../shared/anel/anel';
import { CardPet } from '../../shared/card-pet/card-pet';
import { PerfilPet } from '../../shared/perfil-pet/perfil-pet';
import { QueroConhecer } from '../../shared/quero-conhecer/quero-conhecer';

// Início do app: um resumo do que importa agora.
@Component({
  selector: 'app-home',
  imports: [RouterLink, Anel, CardPet, PerfilPet, QueroConhecer],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  petService = inject(PetService);
  adocao = inject(AdocaoService);
  usuario = inject(UsuarioService);
  etapas = ETAPAS;

  // "Bom dia", "Boa tarde" ou "Boa noite" conforme a hora
  hora = new Date().getHours();
  saudacao = this.hora < 12 ? 'Bom dia' : this.hora < 18 ? 'Boa tarde' : 'Boa noite';

  // os 4 pets mais compatíveis
  recomendados = [...this.petService.pets].sort((a, b) => b.compatibilidade - a.compatibilidade).slice(0, 4);

  // a solicitação mais adiantada que ainda está em andamento
  emAndamento = computed(() =>
    this.adocao.solicitacoes()
      .filter(s => s.status === 'aceita' || s.status === 'analise')
      .sort((a, b) => b.etapa - a.etapa)[0]
  );

  petAberto = signal<Pet | null>(null);
  petQueroConhecer = signal<Pet | null>(null);

  queroConhecer(pet: Pet) {
    this.petAberto.set(null);
    this.petQueroConhecer.set(pet);
  }
}
