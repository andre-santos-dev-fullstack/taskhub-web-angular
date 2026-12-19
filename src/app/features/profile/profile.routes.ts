import { Routes } from '@angular/router';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/** Perfil do usuário autenticado. Tela real na Etapa 6. */
export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    title: 'Perfil',
    component: PlaceholderPage,
    data: { heading: 'Perfil', stage: 6 },
  },
];
