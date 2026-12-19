import { Routes } from '@angular/router';
import { NotFoundPage } from './shared/components/not-found-page/not-found-page';

/**
 * Rotas de topo. Cada área usa seu layout; layouts e funcionalidades são carregados sob demanda
 * (um chunk cada), então quem abre o login não baixa a sidebar, e vice-versa.
 *
 * Previsto para a Etapa 2: as rotas de auth ganham um guard que desvia quem já está logado, e as
 * do layout principal passam a exigir autenticação.
 */
export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () => import('./layout/auth-layout/auth-layout').then((m) => m.AuthLayout),
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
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
        loadChildren: () =>
          import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
      },
    ],
  },
  { path: '**', title: 'Página não encontrada', component: NotFoundPage },
];
