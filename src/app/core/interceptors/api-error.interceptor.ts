import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthStateService } from '../auth/auth-state.service';
import { AuthService } from '../auth/auth.service';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { toApiError } from '../http/api-error';

/**
 * Tratamento central de erros HTTP.
 *
 * - Toda falha vira {@link ApiError}, com mensagem pronta para o usuário (400, 403, 404, 409 e
 *   5xx incluídos). Cada tela decide como exibir: no formulário, num toast ou num estado vazio.
 * - 401 numa chamada autenticada significa token vencido ou recusado: a sessão é encerrada aqui,
 *   num lugar só, e o usuário volta ao login. O 401 do próprio login (senha errada) não entra
 *   nessa regra; ele chega à tela como erro comum.
 */
export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const authState = inject(AuthStateService);
  const authService = inject(AuthService);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const isLogin = request.url === API_ENDPOINTS.auth.login;
      if (error.status === 401 && !isLogin && authState.user() !== null) {
        authService.logout('expired');
      }

      return throwError(() => toApiError(error));
    }),
  );
};
