import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { fetchAllPages } from '../http/pagination';
import { toQueryParams } from '../http/query-params';
import { PageResponse, Task, TaskListQuery, Uuid } from '../models';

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
}
