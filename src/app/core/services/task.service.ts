import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { fetchAllPages } from '../http/pagination';
import { toQueryParams } from '../http/query-params';
import {
  CreateTaskRequest,
  PageResponse,
  Task,
  TaskListQuery,
  TaskPriority,
  TaskStatus,
  UpdateTaskRequest,
  Uuid,
} from '../models';

/** Chamadas HTTP de `/projects/{projectId}/tasks`: na API, toda tarefa pertence a um projeto. */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);

  list(projectId: Uuid, query: TaskListQuery = {}): Observable<PageResponse<Task>> {
    return this.http.get<PageResponse<Task>>(API_ENDPOINTS.tasks.collection(projectId), {
      params: toQueryParams(query),
    });
  }

  /** Todas as tarefas de um projeto, mais recentes primeiro. */
  listAll(projectId: Uuid): Observable<Task[]> {
    return fetchAllPages((page, size) =>
      this.list(projectId, { page, size, sort: { field: 'createdAt', direction: 'desc' } }),
    );
  }

  get(projectId: Uuid, taskId: Uuid): Observable<Task> {
    return this.http.get<Task>(API_ENDPOINTS.tasks.item(projectId, taskId));
  }

  /** Projeto arquivado devolve 409; prazo no passado, 400. */
  create(projectId: Uuid, request: CreateTaskRequest): Observable<Task> {
    return this.http.post<Task>(API_ENDPOINTS.tasks.collection(projectId), request);
  }

  /** Título, descrição e prazo (PUT). Tarefa encerrada devolve 409. */
  update(projectId: Uuid, taskId: Uuid, request: UpdateTaskRequest): Observable<Task> {
    return this.http.put<Task>(API_ENDPOINTS.tasks.item(projectId, taskId), request);
  }

  /** Transição fora de `TASK_STATUS_TRANSITIONS` devolve 409. */
  changeStatus(projectId: Uuid, taskId: Uuid, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(API_ENDPOINTS.tasks.status(projectId, taskId), { status });
  }

  /** Tarefa encerrada devolve 409. A resposta traz a urgência recalculada. */
  changePriority(projectId: Uuid, taskId: Uuid, priority: TaskPriority): Observable<Task> {
    return this.http.patch<Task>(API_ENDPOINTS.tasks.priority(projectId, taskId), { priority });
  }

  /** Exclusão lógica. */
  delete(projectId: Uuid, taskId: Uuid): Observable<void> {
    return this.http.delete<void>(API_ENDPOINTS.tasks.item(projectId, taskId));
  }
}
