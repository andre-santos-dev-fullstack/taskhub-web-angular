import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthStateService } from '../auth/auth-state.service';

/**
 * Anexa `Authorization: Bearer {token}` às chamadas da TaskHub API. Requisições para qualquer
 * outra origem seguem sem o token, para ele não vazar para terceiros.
 */
export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(AuthStateService).accessToken();

  if (!token || !request.url.startsWith(environment.apiBaseUrl)) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
