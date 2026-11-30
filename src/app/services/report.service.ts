import { Injectable, inject } from '@angular/core';
import { collection, doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { UsuarioService } from './usuario.service';
@Injectable({providedIn:'root'})
export class ReportService {
  private firebase=inject(FirebaseService); private usuario=inject(UsuarioService);
  novoId(){return doc(collection(this.firebase.db,'reports')).id;}
  async enviar(id:string,targetUserId:string,petId:string|null,reason:string,description:string){
    if(!this.usuario.uid() || !targetUserId || targetUserId===this.usuario.uid())throw new Error('Perfil inválido.');
    const ref=doc(this.firebase.db,'reports',id);
    try {
      await setDoc(ref,{reporterId:this.usuario.uid(),targetUserId,petId,reason,
        description:description.trim(),status:'open',createdAt:serverTimestamp()});
    } catch(error) {
      const previous=await getDocFromServer(ref);
      if (!previous.exists() || previous.data()['reporterId']!==this.usuario.uid()
          || previous.data()['targetUserId']!==targetUserId) throw error;
    }
  }
}
