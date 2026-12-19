import { IsoDateTime, Uuid } from './api.types';
import { PageRequest } from './page.model';

/** `ProjectStatus` da API. Projeto `ARCHIVED` continua consultável, mas não recebe tarefas novas. */
export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';

/** `ProjectResponse` da API. */
export interface Project {
  id: Uuid;
  name: string;
  description: string | null;
  ownerId: Uuid;
  status: ProjectStatus;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

/** `CreateProjectRequest` — `POST /projects`. Todo projeto nasce `ACTIVE`; o dono vem do token. */
export interface CreateProjectRequest {
  name: string;
  description?: string | null;
}

/** `UpdateProjectRequest` — `PUT /projects/{id}`. Substituição completa, status incluído. */
export interface UpdateProjectRequest {
  name: string;
  description?: string | null;
  status: ProjectStatus;
}

/** Campos aceitos em `?sort=` na listagem de projetos. Padrão: `createdAt,desc`. */
export type ProjectSortField = 'createdAt' | 'updatedAt' | 'name';

/** Filtros de `GET /projects`. `search` procura no nome, sem diferenciar maiúsculas. */
export interface ProjectListQuery extends PageRequest<ProjectSortField> {
  status?: ProjectStatus;
  search?: string;
}

/** Limites validados pela API (`Project`). */
export const PROJECT_LIMITS = {
  nameMaxLength: 150,
  descriptionMaxLength: 2000,
} as const;
