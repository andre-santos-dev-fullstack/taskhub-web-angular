import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { TaskFormPage } from './task-form/task-form-page';
import { TaskListPage } from './task-list/task-list-page';
import { TASK_ID_PARAM, TASK_PROJECT_PARAM, taskResolver } from './task.resolvers';

/**
 * Tarefas. Na API toda tarefa vive dentro de um projeto, por isso a edição leva os dois ids:
 * /tasks/:projectId/:taskId/edit. A lista recebe o projeto em `?project=`.
 */
export const TASKS_ROUTES: Routes = [
  {
    path: '',
    title: 'Tarefas',
    children: [
      { path: '', component: TaskListPage },
      {
        path: 'new',
        title: 'Nova tarefa',
        component: TaskFormPage,
        canDeactivate: [unsavedChangesGuard],
      },
      {
        path: `:${TASK_PROJECT_PARAM}/:${TASK_ID_PARAM}/edit`,
        title: 'Editar tarefa',
        resolve: { task: taskResolver },
        component: TaskFormPage,
        canDeactivate: [unsavedChangesGuard],
      },
    ],
  },
];
