import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdocaoService } from '../../services/adocao.service';
import { AvisoService } from '../../services/aviso.service';
import { MINHAS_RESPOSTAS } from '../../services/dados';
import { PetService } from '../../services/pet.service';
import { UsuarioService } from '../../services/usuario.service';
import { Anel } from '../../shared/anel/anel';

@Component({
  selector: 'app-perfil',
  imports: [RouterLink, Anel],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class Perfil {
  petService = inject(PetService);
  adocao = inject(AdocaoService);
  aviso = inject(AvisoService);
  usuario = inject(UsuarioService);

  respostas = MINHAS_RESPOSTAS;

  notificacoes = signal(true);
  localizacao = signal(true);
  previaAberta = signal(false);        // janela "o que o responsável vê"
  privacidadeAberta = signal(false);   // janela de privacidade (LGPD)

  alternarNotificacoes() {
    this.notificacoes.set(!this.notificacoes());
    this.aviso.mostrar(this.notificacoes() ? 'Notificações ligadas' : 'Notificações desligadas');
  }

  alternarLocalizacao() {
    this.localizacao.set(!this.localizacao());
    this.aviso.mostrar(this.localizacao() ? 'Usando sua localização aproximada' : 'Localização desligada: escolha a cidade manualmente');
  }
}
