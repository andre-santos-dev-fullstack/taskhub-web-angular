import { Routes } from '@angular/router';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/** Painel inicial. Tela real na Etapa 3. */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    title: 'Dashboard',
    component: PlaceholderPage,
    data: { heading: 'Dashboard', stage: 3 },
  },
];
