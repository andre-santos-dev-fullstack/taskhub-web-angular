import { environment } from '../../../environments/environment';
import { Uuid } from '../models';

const base = environment.apiBaseUrl;

/**
 * Ids chegam da URL da aplicação (rota, query string) e podem ser qualquer texto. Codificados,
 * não conseguem mudar o caminho (`../outro-servico`) de uma chamada que leva o token.
 */
const id = (value: Uuid) => encodeURIComponent(value);

const project = (projectId: Uuid) => `${base}/projects/${id(projectId)}`;
const task = (projectId: Uuid, taskId: Uuid) => `${project(projectId)}/tasks/${id(taskId)}`;

/**
 * Rotas da API, num lugar só (espelha `ApiPaths` do backend). Os serviços montam as URLs daqui;
 * nenhum componente conhece caminho de API.
 */
export const API_ENDPOINTS = {
  auth: {
    register: `${base}/auth/register`,
    login: `${base}/auth/login`,
    /** `GET` lê e `PUT` atualiza o usuário dono do token. */
    me: `${base}/auth/me`,
  },
  projects: {
    collection: `${base}/projects`,
    item: project,
  },
  tasks: {
    collection: (projectId: Uuid) => `${project(projectId)}/tasks`,
    item: task,
    status: (projectId: Uuid, taskId: Uuid) => `${task(projectId, taskId)}/status`,
    priority: (projectId: Uuid, taskId: Uuid) => `${task(projectId, taskId)}/priority`,
  },
} as const;
