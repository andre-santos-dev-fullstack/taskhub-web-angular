import { Routes } from '@angular/router';
import { NotFoundPage } from './shared/components/not-found-page/not-found-page';

/**
 * Rotas de topo. Cada funcionalidade é carregada sob demanda (um chunk por feature).
 *
 * Previsto para a Etapa 2: as rotas de auth ficam públicas (com guard que desvia quem já está
 * logado) e as demais passam a ser filhas do layout principal, protegidas pelo AuthGuard.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  {
    path: 'projects',
    loadChildren: () =>
      import('./features/projects/projects.routes').then((m) => m.PROJECTS_ROUTES),
  },
  {
    path: 'tasks',
    loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
  },
  {
    path: 'profile',
    loadChildren: () => import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
  },
  { path: '**', title: 'Página não encontrada', component: NotFoundPage },
];
