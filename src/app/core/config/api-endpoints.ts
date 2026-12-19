import { environment } from '../../../environments/environment';
import { Uuid } from '../models';

const base = environment.apiBaseUrl;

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
    item: (id: Uuid) => `${base}/projects/${id}`,
  },
  tasks: {
    collection: (projectId: Uuid) => `${base}/projects/${projectId}/tasks`,
    item: (projectId: Uuid, taskId: Uuid) => `${base}/projects/${projectId}/tasks/${taskId}`,
    status: (projectId: Uuid, taskId: Uuid) =>
      `${base}/projects/${projectId}/tasks/${taskId}/status`,
    priority: (projectId: Uuid, taskId: Uuid) =>
      `${base}/projects/${projectId}/tasks/${taskId}/priority`,
  },
} as const;
