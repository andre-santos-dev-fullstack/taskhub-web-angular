import { Routes } from '@angular/router';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/** Gerenciamento de projetos. Telas reais (listagem, detalhe, formulário) na Etapa 4. */
export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Projetos',
    component: PlaceholderPage,
    data: { heading: 'Projetos', stage: 4 },
  },
];
