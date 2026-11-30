import { Component, inject, input, output, signal } from '@angular/core';
import { ReportService } from '../../services/report.service';
import { mensagemErro } from '../../services/firebase.service';
@Component({selector:'app-denuncia',templateUrl:'./denuncia.html',styleUrl:'./denuncia.css'})
export class Denuncia {
  alvo=input(''); targetUserId=input(''); petId=input<string|null>(null); fechar=output();
  private reports=inject(ReportService);private id=this.reports.novoId();
  motivos=['Maus-tratos','Abandono','Venda de animal','Informação falsa','Golpe ou fraude','Assédio','Perfil falso','Outro motivo'];
  motivo=signal('');descricao=signal('');ocupado=signal(false);erro=signal('');enviado=signal(false);
  async enviar(){if(this.ocupado()||!this.motivo()||this.descricao().trim().length<10)return;
    this.ocupado.set(true);this.erro.set('');
    try{await this.reports.enviar(this.id,this.targetUserId(),this.petId(),this.motivo(),this.descricao());this.enviado.set(true);}
    catch(error){this.erro.set(mensagemErro(error));}finally{this.ocupado.set(false);}}
}
