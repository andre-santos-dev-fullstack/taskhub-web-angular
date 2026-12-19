import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { asApiError } from '../../core/http/api-error';
import { Task } from '../../core/models';
import { TaskService } from '../../core/services/task.service';
import { ToastService } from '../../shared/components/toast/toast.service';

export const TASK_PROJECT_PARAM = 'projectId';
export const TASK_ID_PARAM = 'taskId';

/**
 * Carrega a tarefa da rota de edição. Inexistente, excluída ou de outro usuário: avisa e volta
 * para as tarefas do projeto.
 */
export const taskResolver: ResolveFn<Task> = (route) => {
  const router = inject(Router);
  const toast = inject(ToastService);
  const projectId = route.paramMap.get(TASK_PROJECT_PARAM)!;

  return inject(TaskService)
    .get(projectId, route.paramMap.get(TASK_ID_PARAM)!)
    .pipe(
      catchError((failure: unknown) => {
        const error = asApiError(failure);
        // O detail do 404 traz o UUID, que não diz nada a quem lê.
        toast.error(
          error.status === 404 ? 'Esta tarefa não existe ou foi excluída.' : error.message,
        );
        return of(
          new RedirectCommand(
            router.createUrlTree(['/tasks'], { queryParams: { project: projectId } }),
          ),
        );
      }),
    );
};
