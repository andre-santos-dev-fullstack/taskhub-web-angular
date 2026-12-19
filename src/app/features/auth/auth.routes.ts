import { Routes } from '@angular/router';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/** Rotas públicas de autenticação. Telas reais na Etapa 2. */
export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    title: 'Entrar',
    component: PlaceholderPage,
    data: { heading: 'Entrar', stage: 2 },
  },
  {
    path: 'register',
    title: 'Criar conta',
    component: PlaceholderPage,
    data: { heading: 'Criar conta', stage: 2 },
  },
];
