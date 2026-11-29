import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AvisoService } from '../../services/aviso.service';
import { UsuarioService } from '../../services/usuario.service';
import { Logo } from '../../shared/logo/logo';

// Tela de entrar / criar conta.
// Por enquanto não existe back-end: qualquer e-mail e senha preenchidos entram.
@Component({
  selector: 'app-entrar',
  imports: [Logo, RouterLink],
  templateUrl: './entrar.html',
  styleUrl: './entrar.css'
})
export class Entrar {
  router = inject(Router);
  aviso = inject(AvisoService);
  usuario = inject(UsuarioService);

  modo = signal<'entrar' | 'criar'>('entrar');
  mostrarSenha = signal(false);
  erro = signal('');

  nome = signal('');
  email = signal('');
  senha = signal('');
  aceitouTermos = signal(false);

  trocarModo(modo: 'entrar' | 'criar') {
    this.modo.set(modo);
    this.erro.set('');
  }

  // confere os campos; devolve a mensagem de erro, ou '' se estiver tudo certo
  validar() {
    if (this.modo() === 'criar' && !this.nome()) return 'Digite seu nome.';
    if (!this.email().includes('@')) return 'Digite um e-mail válido.';
    if (this.senha().length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (this.modo() === 'criar' && !this.aceitouTermos()) return 'Você precisa aceitar os termos para criar a conta.';
    return '';
  }

  enviar() {
    this.erro.set(this.validar());
    if (this.erro()) return;   // tem erro: para aqui e mostra a mensagem

    if (this.modo() === 'criar') {
      this.usuario.nome.set(this.nome().split(' ')[0]);   // guarda só o primeiro nome
    }
    this.aviso.mostrar(`Bem-vindo, ${this.usuario.nome()}!`);
    this.router.navigateByUrl('/inicio');
  }

  esqueciSenha() {
    // a mesma mensagem para qualquer e-mail: assim ninguém descobre quem tem conta
    this.aviso.mostrar('Se o e-mail estiver cadastrado, enviamos as instruções');
  }
}
