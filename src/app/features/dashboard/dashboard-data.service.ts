import { Injectable, inject } from '@angular/core';
import { Observable, from, map, mergeMap, of, switchMap, toArray } from 'rxjs';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { DashboardSummary, summarize, TaskWithProject } from './dashboard-summary';

/** Quantos projetos têm as tarefas buscadas ao mesmo tempo. */
const TASK_REQUEST_CONCURRENCY = 4;

/**
 * Reúne os dados do dashboard.
 *
 * A API não lista tarefas fora de um projeto nem oferece estatísticas, então o custo é:
 * as páginas de `/projects` + as páginas de `/projects/{id}/tasks` de cada projeto (100 itens por
 * página). Com poucos projetos, são poucas chamadas; com muitos, o carregamento cresce na mesma
 * proporção. Um endpoint de resumo na API eliminaria isso (veja docs/api-contracts.md).
 */
@Injectable({ providedIn: 'root' })
export class DashboardDataService {
  private readonly projects = inject(ProjectService);
  private readonly tasks = inject(TaskService);

  load(): Observable<DashboardSummary> {
    return this.projects
      .listAll()
      .pipe(
        switchMap((projects) =>
          this.loadTasks(projects).pipe(map((tasks) => summarize(projects, tasks, Date.now()))),
        ),
      );
  }

  private loadTasks(projects: Project[]): Observable<TaskWithProject[]> {
    if (projects.length === 0) {
      return of([]);
    }

    return from(projects).pipe(
      mergeMap(
        (project) =>
          this.tasks
            .listAll(project.id)
            .pipe(map((tasks) => tasks.map((task) => ({ ...task, projectName: project.name })))),
        TASK_REQUEST_CONCURRENCY,
      ),
      toArray(),
      map((perProject) => perProject.flat()),
    );
  }
}
