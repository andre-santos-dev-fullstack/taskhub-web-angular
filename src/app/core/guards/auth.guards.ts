import { inject } from '@angular/core';
import { CanMatchFn, Router, UrlSegment } from '@angular/router';
import { AuthStateService } from '../auth/auth-state.service';
import { HOME_ROUTE, LOGIN_ROUTE } from '../auth/auth.service';

/**
 * Área autenticada. Sem sessão válida, leva ao login guardando o destino completo em `returnUrl`,
 * com a query string: quem abre `/tasks?project=X&status=TODO` volta para os mesmos filtros.
 *
 * `canMatch`, e não `canActivate`: a rota nem casa para quem não está logado, então o chunk do
 * layout principal não chega a ser baixado.
 */
export const authGuard: CanMatchFn = (_route, segments: UrlSegment[]) => {
  if (inject(AuthStateService).isAuthenticated()) {
    return true;
  }

  const router = inject(Router);
  const attempted =
    router.currentNavigation()?.extractedUrl.toString() ??
    '/' + segments.map((segment) => segment.path).join('/');

  return router.createUrlTree([LOGIN_ROUTE], {
    queryParams: attempted === '/' ? {} : { returnUrl: attempted },
  });
};

/** Telas de login e cadastro: quem já está logado vai direto para o dashboard. */
export const guestGuard: CanMatchFn = () =>
  inject(AuthStateService).isAuthenticated() ? inject(Router).parseUrl(HOME_ROUTE) : true;
