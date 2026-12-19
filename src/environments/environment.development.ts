import { Environment } from './environment.model';

/**
 * Desenvolvimento. `/api` é encaminhado pelo `ng serve` para `http://localhost:8080` (veja
 * `proxy.conf.json`), então o navegador fala com uma origem só e a API não precisa de CORS.
 */
export const environment: Environment = {
  production: false,
  apiBaseUrl: '/api/v1',
};
