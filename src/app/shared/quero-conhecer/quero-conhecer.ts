import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Pet } from '../../models';
import { AdocaoService } from '../../services/adocao.service';
import { MINHAS_RESPOSTAS } from '../../services/dados';
import { PetService } from '../../services/pet.service';

// Fluxo "Quero conhecer" em 3 passos: antes de enviar → revisar → enviado.
// Não é "adotar agora": só cria uma solicitação que o responsável vai analisar.
@Component({
  selector: 'app-quero-conhecer',
  templateUrl: './quero-conhecer.html',
  styleUrl: './quero-conhecer.css'
})
export class QueroConhecer {
  pet = input.required<Pet>();
  fechar = output();

  petService = inject(PetService);
  adocao = inject(AdocaoService);
  router = inject(Router);

  passo = signal(1);          // 1, 2 ou 3
  concordo = signal(false);   // marcou a caixinha de declaração?
  respostas = MINHAS_RESPOSTAS;
  responsavel = computed(() => this.petService.responsavel(this.pet()));

  enviar() {
    this.adocao.enviarSolicitacao(this.pet().id);
    this.passo.set(3);
  }

  acompanhar() {
    this.fechar.emit();
    this.router.navigateByUrl('/solicitacoes');
  }
}
