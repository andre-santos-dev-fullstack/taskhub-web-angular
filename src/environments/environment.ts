import { Environment } from './environment.model';

/**
 * Produção. `apiBaseUrl` relativo: o build é servido no mesmo domínio da API (ou atrás de um
 * proxy reverso que encaminha `/api`), porque a API não habilita CORS.
 */
export const environment: Environment = {
  production: true,
  apiBaseUrl: '/api/v1',
};
