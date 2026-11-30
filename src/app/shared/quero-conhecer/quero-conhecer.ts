import { Component, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Pet } from '../../models';
import { AdocaoService } from '../../services/adocao.service';
import { UsuarioService } from '../../services/usuario.service';
import { mensagemErro } from '../../services/firebase.service';
@Component({selector:'app-quero-conhecer', templateUrl:'./quero-conhecer.html', styleUrl:'./quero-conhecer.css'})
export class QueroConhecer {
  pet = input.required<Pet>(); fechar = output();
  adocao = inject(AdocaoService); usuario = inject(UsuarioService); router = inject(Router);
  ocupado = signal(false); erro = signal('');
  async enviar() {
    if (this.ocupado()) return;
    this.ocupado.set(true);
    try { await this.adocao.conversar(this.pet()); this.fechar.emit(); await this.router.navigateByUrl('/mensagens'); }
    catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.ocupado.set(false); }
  }
}
