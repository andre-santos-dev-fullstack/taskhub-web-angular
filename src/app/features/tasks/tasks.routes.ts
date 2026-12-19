import { Routes } from '@angular/router';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/**
 * Gerenciamento de tarefas. Telas reais na Etapa 5.
 *
 * Na API, toda tarefa vive dentro de um projeto (`/projects/{projectId}/tasks`); não existe
 * listagem global. A tela de tarefas trabalha a partir do projeto selecionado no filtro.
 */
export const TASKS_ROUTES: Routes = [
  {
    path: '',
    title: 'Tarefas',
    component: PlaceholderPage,
    data: { heading: 'Tarefas', stage: 5 },
  },
];
