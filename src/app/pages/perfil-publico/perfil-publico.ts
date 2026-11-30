import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { doc, getDoc } from 'firebase/firestore';
import { FirebaseService, mensagemErro } from '../../services/firebase.service';
import { UsuarioService } from '../../services/usuario.service';
import { PetService } from '../../services/pet.service';
import { Denuncia } from '../../shared/denuncia/denuncia';
@Component({selector:'app-perfil-publico',imports:[RouterLink,Denuncia],template:`
<main class="pagina">
  <section class="cartao" style="padding:24px">
    @if(foto()){<img [src]="foto()" alt="Foto do perfil" style="width:90px;height:90px;object-fit:cover;border-radius:50%">}
    <h1>{{nome()}}</h1><p>{{adotados()}} adoções informadas pelo responsável</p>
    @if(erro()){<p role="alert">{{erro()}}</p>}
    @if(uid()!==usuario.uid()){<button class="botao botao-claro" (click)="denuncia.set(true)">Denunciar perfil</button>}
    @else{<a class="botao botao-claro" routerLink="/perfil">Editar meu perfil</a>}
  </section>
  <h2>Anúncios</h2><div class="grade">@for(p of anuncios();track p.id){<article class="cartao" style="padding:16px"><img [src]="pets.foto(p.fotos[0])" [alt]="p.nome" style="width:100%;height:180px;object-fit:contain"><h3>{{p.nome}}</h3><p>{{p.isAdopted?'Adoção concluída':p.bairro}}</p><a routerLink="/explorar">Ver pets disponíveis</a></article>}</div>
</main>
@if(denuncia()){<app-denuncia [alvo]="nome()" [targetUserId]="uid()" (fechar)="denuncia.set(false)"/>}`})
export class PerfilPublico {
  private route=inject(ActivatedRoute);private firebase=inject(FirebaseService);usuario=inject(UsuarioService);pets=inject(PetService);
  uid=signal('');nome=signal('Perfil');foto=signal('');erro=signal('');denuncia=signal(false);
  anuncios=computed(()=>this.pets.todos().filter(p=>p.responsavelId===this.uid()));
  adotados=computed(()=>this.anuncios().filter(p=>p.isAdopted).length);
  constructor(){const sub=this.route.paramMap.subscribe(params=>{this.uid.set(params.get('uid')??'');void this.carregar();});inject(DestroyRef).onDestroy(()=>sub.unsubscribe());}
  async carregar(){const uid=this.uid();this.nome.set('Perfil');this.foto.set('');this.erro.set('');
    try{const result=await getDoc(doc(this.firebase.db,'publicProfiles',uid));if(uid!==this.uid())return;
      this.nome.set(result.data()?.['name'] || this.anuncios()[0]?.responsavelNome || 'Perfil');this.foto.set(result.data()?.['photoUrl']??'');}
    catch(error){this.erro.set(mensagemErro(error));}}
}
