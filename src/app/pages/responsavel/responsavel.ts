import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Candidato } from '../../models';
import { AdocaoService } from '../../services/adocao.service';
import { AvisoService } from '../../services/aviso.service';
import { PetService } from '../../services/pet.service';
import { Anel } from '../../shared/anel/anel';
import { Conexao } from '../../shared/conexao/conexao';

// Área do responsável (quem está doando): vê os candidatos e decide.
// Para a demonstração, mostramos os pets da Carla.
@Component({
  selector: 'app-responsavel',
  imports: [RouterLink, Anel, Conexao],
  templateUrl: './responsavel.html',
  styleUrl: './responsavel.css'
})
export class Responsavel {
  adocao = inject(AdocaoService);
  petService = inject(PetService);
  router = inject(Router);
  aviso = inject(AvisoService);

  meusPets = this.petService.pets.filter(p => p.responsavelId === 'carla');
  novos = computed(() => this.adocao.candidatos().filter(c => c.status === 'analise'));
  decididos = computed(() => this.adocao.candidatos().filter(c => c.status !== 'analise'));

  candidatoAberto = signal<Candidato | null>(null);
  conexao = signal<Candidato | null>(null);   // candidato que acabou de ser aceito
  conversaCriada = '';

  aceitar(candidato: Candidato) {
    const pet = this.petService.buscar(candidato.petId);
    this.conversaCriada = this.adocao.aceitarCandidato(candidato.id, pet.nome);
    this.candidatoAberto.set(null);
    this.conexao.set(candidato);
  }

  recusar(candidato: Candidato) {
    this.adocao.recusarCandidato(candidato.id);
    this.candidatoAberto.set(null);
    this.aviso.mostrar(`${candidato.nome} recebeu uma mensagem gentil de recusa`);
  }

  abrirConversa() {
    this.adocao.abrirConversa(this.conversaCriada);
    this.router.navigateByUrl('/mensagens');
  }

  pedidosDoPet(petId: string) {
    return this.adocao.candidatos().filter(c => c.petId === petId).length;
  }
}
