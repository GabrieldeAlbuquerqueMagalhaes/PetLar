import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from './usuario.service';
import { TermsService } from './terms.service';
import { IdentityService } from './identity.service';
export const authGuard: CanActivateFn = async () => {
  const user = inject(UsuarioService); const router = inject(Router);
  const terms = inject(TermsService);
  const identity = inject(IdentityService);
  try {
    await user.preparar();
    if (!user.uid()) return router.parseUrl('/entrar');
    if (!(await terms.consultar())) return router.parseUrl('/termo');
    if (await identity.precisaApresentar()) return router.parseUrl('/identificacao');
    return true;
  } catch (error) {
    console.warn('Não foi possível concluir a entrada:', (error as Error).message);
    return router.parseUrl(user.uid() ? '/termo' : '/entrar');
  }
};
