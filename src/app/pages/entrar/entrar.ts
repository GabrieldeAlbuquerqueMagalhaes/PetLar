import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AvisoService } from '../../services/aviso.service';
import { UsuarioService } from '../../services/usuario.service';
import { mensagemErro } from '../../services/firebase.service';
import { Logo } from '../../shared/logo/logo';
@Component({ selector: 'app-entrar', imports: [Logo, RouterLink], templateUrl: './entrar.html', styleUrl: './entrar.css' })
export class Entrar {
  router = inject(Router); aviso = inject(AvisoService); usuario = inject(UsuarioService);
  modo = signal<'entrar' | 'criar'>('entrar'); mostrarSenha = signal(false); erro = signal('');
  nome = signal(''); email = signal(''); senha = signal(''); ocupado = signal(false);
  trocarModo(modo: 'entrar' | 'criar') { if (!this.ocupado()) { this.modo.set(modo); this.erro.set(''); } }
  async autenticar(action: () => Promise<void>) {
    if (this.ocupado()) return;
    this.ocupado.set(true); this.erro.set('');
    try { await action(); await this.router.navigateByUrl('/inicio'); }
    catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.ocupado.set(false); }
  }
  async enviar() {
    if (this.modo() === 'criar' && this.nome().trim().length < 2) { this.erro.set('Informe seu nome.'); return; }
    if (!this.email().includes('@') || this.senha().length < 6) {
      this.erro.set('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.'); return;
    }
    await this.autenticar(() => this.modo() === 'criar'
      ? this.usuario.criar(this.nome(), this.email(), this.senha())
      : this.usuario.entrar(this.email(), this.senha()));
  }
  google() { return this.autenticar(() => this.usuario.google()); }
  async esqueciSenha() {
    if (this.ocupado()) return;
    if (!this.email().includes('@')) { this.erro.set('Digite seu e-mail para receber a recuperação.'); return; }
    this.ocupado.set(true);
    try { await this.usuario.recuperar(this.email()); this.aviso.mostrar('Se o e-mail estiver cadastrado, você receberá as instruções.'); }
    catch (error) { this.erro.set(mensagemErro(error)); }
    finally { this.ocupado.set(false); }
  }
}
