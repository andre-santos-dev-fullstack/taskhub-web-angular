import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import localePt from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withRouterConfig,
} from '@angular/router';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { apiErrorInterceptor } from './core/interceptors/api-error.interceptor';
import { authTokenInterceptor } from './core/interceptors/auth-token.interceptor';
import { PageTitleStrategy } from './core/services/page-title.strategy';

// Datas, números e percentuais no formato brasileiro (DatePipe, PercentPipe...).
registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    provideRouter(
      routes,
      // Parâmetros de rota (ex.: `:id`) chegam aos componentes como `input()`.
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      // Navegação cancelada (ex.: "Continuar editando" depois do voltar do navegador) devolve o
      // histórico ao ponto certo; o padrão ('replace') sobrescreveria a entrada anterior.
      withRouterConfig({ canceledNavigationResolution: 'computed' }),
    ),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    // Ordem: o token entra primeiro; o tratamento de erro envolve a requisição já autenticada.
    provideHttpClient(withFetch(), withInterceptors([authTokenInterceptor, apiErrorInterceptor])),
    // Antes da primeira navegação, para os guards já enxergarem a sessão gravada.
    provideAppInitializer(() => inject(AuthService).restoreSession()),
  ],
};
