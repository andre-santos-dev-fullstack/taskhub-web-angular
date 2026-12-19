import { IsoDateTime, Uuid } from './api.types';
import { PageRequest } from './page.model';

/** `TaskStatus` da API. `DONE` e `CANCELLED` são estados encerrados. */
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

/** `TaskPriority` da API. */
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

/** `TaskResponse` da API. Toda tarefa pertence a um projeto: as rotas são `/projects/{projectId}/tasks`. */
export interface Task {
  id: Uuid;
  projectId: Uuid;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: IsoDateTime | null;
  /** Calculado pela API no momento da leitura; 0 para tarefa encerrada. Não é persistido. */
  urgencyScore: number;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

/**
 * `CreateTaskRequest` — `POST /projects/{projectId}/tasks`. Toda tarefa nasce `TODO`.
 * Sem `priority`, a API assume `MEDIUM`. Prazo no passado devolve 400; projeto arquivado, 409.
 */
export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: IsoDateTime | null;
}

/**
 * `UpdateTaskRequest` — `PUT /projects/{projectId}/tasks/{taskId}`. Substitui título, descrição e
 * prazo; status e prioridade têm endpoints próprios. Tarefa encerrada devolve 409.
 */
export interface UpdateTaskRequest {
  title: string;
  description?: string | null;
  dueDate?: IsoDateTime | null;
}

/** `PATCH /projects/{projectId}/tasks/{taskId}/status`. Transição não permitida devolve 409. */
export interface ChangeTaskStatusRequest {
  status: TaskStatus;
}

/** `PATCH /projects/{projectId}/tasks/{taskId}/priority`. Tarefa encerrada devolve 409. */
export interface ChangeTaskPriorityRequest {
  priority: TaskPriority;
}

/**
 * Transições aceitas pela API (`TaskStatusTransitions`). Serve para a interface só oferecer o que
 * a API vai aceitar; a palavra final continua sendo da API.
 */
export const TASK_STATUS_TRANSITIONS: Readonly<Record<TaskStatus, readonly TaskStatus[]>> = {
  TODO: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['TODO', 'DONE', 'CANCELLED'],
  DONE: ['IN_PROGRESS'],
  CANCELLED: ['TODO'],
};

/** Concluída ou cancelada: fora do fluxo, sem edição nem troca de prioridade (`TaskStatus.isClosed`). */
export function isClosed(status: TaskStatus): boolean {
  return status === 'DONE' || status === 'CANCELLED';
}

/** Ainda no fluxo de trabalho e com o prazo já vencido em `now`. A API não tem esse filtro. */
export function isOverdue(task: Pick<Task, 'status' | 'dueDate'>, now: number): boolean {
  return !isClosed(task.status) && task.dueDate !== null && Date.parse(task.dueDate) < now;
}

/** Campos aceitos em `?sort=` na listagem de tarefas. Padrão: `createdAt,desc`. */
export type TaskSortField = 'createdAt' | 'dueDate' | 'priority' | 'title' | 'status';

/** Filtros de `GET /projects/{projectId}/tasks`. `search` procura no título. */
export interface TaskListQuery extends PageRequest<TaskSortField> {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  /** Só tarefas com prazo até este instante, inclusive. */
  dueBefore?: IsoDateTime;
}

/** Limites validados pela API (`Task`). */
export const TASK_LIMITS = {
  titleMaxLength: 200,
  descriptionMaxLength: 4000,
} as const;
