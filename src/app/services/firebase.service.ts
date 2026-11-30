import { Injectable, isDevMode } from '@angular/core';
import { getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

// Public configuration from the mobile project's FlutterFire file. No server secrets.
export const firebaseConfig = {
  apiKey: 'AIzaSyCdDbWQXdVUroyKYiO99u6lC_jM5w5UT8g',
  appId: '1:942195495404:web:8c333e556629c2300af0c9',
  messagingSenderId: '942195495404', projectId: 'petlar-167ed',
  authDomain: 'petlar-167ed.firebaseapp.com',
  storageBucket: 'petlar-167ed.firebasestorage.app',
};
@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private readonly localTest = isDevMode() && ['localhost','127.0.0.1'].includes(location.hostname)
    && (new URLSearchParams(location.search).get('emulators') === '1'
      || sessionStorage.getItem('petlar-local-emulators') === '1');
  private readonly appName = this.localTest ? 'petlar-test' : '[DEFAULT]';
  readonly app = getApps().find(app=>app.name===this.appName) ?? initializeApp(this.localTest
    ? {...firebaseConfig, projectId:'demo-petlar-tests', apiKey:'demo-key'} : firebaseConfig, this.appName);
  readonly auth = getAuth(this.app);
  readonly db = getFirestore(this.app);
  constructor() {
    if (this.localTest) {
      sessionStorage.setItem('petlar-local-emulators','1');
      connectAuthEmulator(this.auth, 'http://127.0.0.1:19099', {disableWarnings:true});
      connectFirestoreEmulator(this.db, '127.0.0.1', 18080);
    }
  }
}
export function mensagemErro(error: unknown): string {
  switch ((error as { code?: string })?.code) {
    case 'identity/required': return 'Informe seu CPF na identificação do perfil para publicar pets ou conversar sobre adoção.';
    case 'auth/invalid-credential': case 'auth/wrong-password': case 'auth/user-not-found':
      return 'Confira seu e-mail e senha e tente novamente.';
    case 'auth/email-already-in-use': return 'Este e-mail já tem uma conta. Entre ou recupere a senha.';
    case 'auth/popup-closed-by-user': case 'auth/cancelled-popup-request': return 'O acesso com Google foi cancelado.';
    case 'auth/popup-blocked': return 'Permita a janela de login no navegador e tente novamente.';
    case 'auth/unauthorized-domain': return 'O login Google ainda não foi liberado para este endereço do site.';
    case 'auth/too-many-requests': return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
    case 'auth/invalid-email': return 'Informe um e-mail válido.';
    case 'auth/weak-password': return 'Use uma senha com pelo menos 6 caracteres.';
    case 'permission-denied': return 'Não foi possível acessar estes dados. Confira se as regras atualizadas foram publicadas.';
    default: return 'Não foi possível concluir. Verifique sua conexão e tente novamente.';
  }
}
