import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { PetService } from '../../services/pet.service';
import { PhotoService } from '../../services/photo.service';
import { mensagemErro } from '../../services/firebase.service';
@Component({selector:'app-perfil',imports:[RouterLink],templateUrl:'./perfil.html',styleUrl:'./perfil.css'})
export class Perfil {
  usuario=inject(UsuarioService); pets=inject(PetService); private photos=inject(PhotoService); private router=inject(Router);
  nome=signal(this.usuario.nome()); cidade=signal(this.usuario.cidade()); previa=signal(this.usuario.foto());
  ocupado=signal(false); mensagem=signal('');
  async selecionar(event:Event) {
    const input=event.target as HTMLInputElement; const file=input.files?.[0]; if(!file || this.ocupado()) return;
    this.ocupado.set(true); this.mensagem.set('');
    try { this.previa.set(await this.photos.upload(file)); this.mensagem.set('Foto carregada. Clique em Salvar perfil para confirmar.'); }
    catch(error) { this.mensagem.set(error instanceof Error ? error.message : 'Não foi possível enviar a foto.'); }
    finally {this.ocupado.set(false);input.value='';}
  }
  async salvar() {
    if(this.ocupado() || this.nome().trim().length<2) return;
    this.ocupado.set(true);this.mensagem.set('');
    try { await this.usuario.salvarPerfil(this.nome(),this.cidade(),this.previa()); this.mensagem.set('Perfil salvo no site e no aplicativo.'); }
    catch(error){this.mensagem.set(mensagemErro(error));}
    finally {this.ocupado.set(false);}
  }
  async sair(){try {await this.usuario.sair();await this.router.navigateByUrl('/entrar');}catch(error){this.mensagem.set(mensagemErro(error));}}
}
