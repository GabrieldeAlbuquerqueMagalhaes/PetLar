import { Component, computed, inject, signal } from '@angular/core';
import { AdocaoService } from '../../services/adocao.service';
import { AvisoService } from '../../services/aviso.service';
import { PetService } from '../../services/pet.service';
import { Anel } from '../../shared/anel/anel';
import { Denuncia } from '../../shared/denuncia/denuncia';
import { Fatores } from '../../shared/fatores/fatores';
import { PerfilPet } from '../../shared/perfil-pet/perfil-pet';
import { QueroConhecer } from '../../shared/quero-conhecer/quero-conhecer';

// Feed "Descobrir": um pet por vez.
// Setas ↑ ↓ (ou os botões) trocam de pet; ← → (ou tocar na foto) trocam de foto.
// Não tem botão de "rejeitar": o pet não é um produto para ser descartado.
@Component({
  selector: 'app-descobrir',
  imports: [Anel, Fatores, PerfilPet, QueroConhecer, Denuncia],
  templateUrl: './descobrir.html',
  styleUrl: './descobrir.css',
  host: { '(document:keydown)': 'teclado($event)' }
})
export class Descobrir {
  petService = inject(PetService);
  adocao = inject(AdocaoService);
  aviso = inject(AvisoService);

  indicePet = signal(0);
  indiceFoto = signal(0);
  pet = computed(() => this.petService.pets[this.indicePet()]);
  responsavel = computed(() => this.petService.responsavel(this.pet()));

  perfilAberto = signal(false);
  queroConhecerAberto = signal(false);
  denunciaAberta = signal(false);

  favoritar() {
    this.petService.alternarFavorito(this.pet().id);
    this.aviso.mostrar(this.petService.ehFavorito(this.pet().id) ? `${this.pet().nome} foi para os favoritos` : 'Removido dos favoritos');
  }

  compartilhar() {
    navigator.clipboard?.writeText(`${location.origin}/descobrir`);
    this.aviso.mostrar(`Link do perfil de ${this.pet().nome} copiado`);
  }

  proximoPet() {
    if (this.indicePet() < this.petService.pets.length - 1) {
      this.indicePet.set(this.indicePet() + 1);
      this.indiceFoto.set(0);
    }
  }

  petAnterior() {
    if (this.indicePet() > 0) {
      this.indicePet.set(this.indicePet() - 1);
      this.indiceFoto.set(0);
    }
  }

  mudarFoto(passo: number) {
    const nova = this.indiceFoto() + passo;
    if (nova >= 0 && nova < this.pet().fotos.length) {
      this.indiceFoto.set(nova);
    }
  }

  // tocar na metade esquerda da foto volta, na direita avança (igual aos stories)
  tocarNaFoto(evento: MouseEvent) {
    const foto = evento.currentTarget as HTMLElement;
    const metade = foto.getBoundingClientRect().left + foto.offsetWidth / 2;
    this.mudarFoto(evento.clientX < metade ? -1 : 1);
  }

  // em qual posição cada foto fica: no centro, do lado ou escondida
  posicaoDaFoto(i: number) {
    if (i === this.indiceFoto()) return 'centro';
    if (i === this.indiceFoto() - 1) return 'esquerda';
    if (i === this.indiceFoto() + 1) return 'direita';
    return 'escondida';
  }

  // no celular: arrastar o dedo para cima passa para o próximo pet
  inicioToque = 0;
  comecouToque(evento: TouchEvent) {
    this.inicioToque = evento.touches[0].clientY;
  }
  terminouToque(evento: TouchEvent) {
    const distancia = evento.changedTouches[0].clientY - this.inicioToque;
    if (distancia < -60) this.proximoPet();
    if (distancia > 60) this.petAnterior();
  }

  queroConhecer() {
    this.perfilAberto.set(false);
    this.queroConhecerAberto.set(true);
  }

  teclado(evento: KeyboardEvent) {
    if (this.perfilAberto() || this.queroConhecerAberto() || this.denunciaAberta()) return;
    if (evento.key === 'ArrowDown') this.proximoPet();
    if (evento.key === 'ArrowUp') this.petAnterior();
    if (evento.key === 'ArrowRight') this.mudarFoto(1);
    if (evento.key === 'ArrowLeft') this.mudarFoto(-1);
  }
}
