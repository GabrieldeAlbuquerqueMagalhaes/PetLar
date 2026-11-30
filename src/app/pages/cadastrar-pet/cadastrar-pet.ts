import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { collection, doc } from 'firebase/firestore';
import { PetService } from '../../services/pet.service';
import { FirebaseService, mensagemErro } from '../../services/firebase.service';
import { PhotoService } from '../../services/photo.service';
import { UsuarioService } from '../../services/usuario.service';
@Component({selector:'app-cadastrar-pet',imports:[RouterLink],templateUrl:'./cadastrar-pet.html',styleUrl:'./cadastrar-pet.css'})
export class CadastrarPet {
  petService = inject(PetService); private firebase = inject(FirebaseService);
  private photos = inject(PhotoService); usuario = inject(UsuarioService);
  private draftId = doc(collection(this.firebase.db,'pets')).id;
  etapas = ['Informações','Fotos','Saúde','Personalidade','Revisão']; etapa = signal(0); enviado = signal(false);
  nome = signal(''); especie = signal('Cão'); sexo = signal('Não sei'); porte = signal('Não informado');
  raca = signal(''); idade = signal(''); local = signal(this.usuario.cidade()); historia = signal('');
  ong = signal(this.usuario.perfil()['housingType'] === 'ONG'); escolhidas = signal<string[]>([]);
  fotos = signal<string[]>([]); ocupado = signal(false); erro = signal('');
  saude = ['Vacinação em dia','Castração','Vermifugação','Convive com outros cães','Convive com gatos','Bom para apartamento']
    .map(pergunta => ({pergunta, resposta:signal('Não sei')}));
  opcoesSaude = ['Sim','Não','Não sei'];
  caracteristicas = ['Carinhoso','Brincalhão','Calmo','Energético','Independente','Tímido','Sociável','Protetor'];
  marcar(c:string) { const list = this.escolhidas(); if(list.includes(c)) this.escolhidas.set(list.filter(v=>v!==c)); else if(list.length<3) this.escolhidas.set([...list,c]); }
  async selecionar(event:Event) {
    const input = event.target as HTMLInputElement; const file = input.files?.[0]; if (!file || this.ocupado()) return;
    this.ocupado.set(true); this.erro.set('');
    try { const url = await this.photos.upload(file); this.fotos.update(list => [...list,url]); }
    catch (error) { this.erro.set(error instanceof Error ? error.message : 'Não foi possível enviar a foto.'); }
    finally { this.ocupado.set(false); input.value=''; }
  }
  async avancar() {
    if(this.ocupado()) return; this.erro.set('');
    if (!this.nome().trim() || !this.local().trim()) { this.erro.set('Informe o nome e a localização do pet.'); this.etapa.set(0); return; }
    if(this.etapa() < 4) { this.etapa.update(v=>v+1); return; }
    this.ocupado.set(true);
    try {
      await this.petService.cadastrar({ name:this.nome().trim(), species:this.especie()==='Cão'?'Cachorro':this.especie(),
        gender:this.sexo(), breed:this.raca().trim() || 'Não informado', age:this.idade().trim() || 'Não informada',
        location:this.local().trim(), latitude:null, longitude:null, description:this.historia().trim(),
        imageUrl:this.fotos()[0] ?? '', images:this.fotos(), isOrganization:this.ong(), size:this.porte(),
        traits:this.escolhidas(), health:this.saude.map(s=>({nome:s.pergunta,valor:s.resposta()})),
      }, this.draftId);
      this.enviado.set(true);
    } catch(error) { this.erro.set(mensagemErro(error)); }
    finally { this.ocupado.set(false); }
  }
  voltar() { if(!this.ocupado()) this.etapa.update(v=>Math.max(0,v-1)); }
}
