import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { fetchAllPages } from '../http/pagination';
import { toQueryParams } from '../http/query-params';
import { PageResponse, Project, ProjectListQuery } from '../models';

/** Chamadas HTTP de `/projects`. */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  list(query: ProjectListQuery = {}): Observable<PageResponse<Project>> {
    return this.http.get<PageResponse<Project>>(API_ENDPOINTS.projects.collection, {
      params: toQueryParams(query),
    });
  }

  /** Todos os projetos visíveis ao usuário (ADMIN: de todos os usuários), mais recentes primeiro. */
  listAll(): Observable<Project[]> {
    return fetchAllPages((page, size) =>
      this.list({ page, size, sort: { field: 'createdAt', direction: 'desc' } }),
    );
  }
}
