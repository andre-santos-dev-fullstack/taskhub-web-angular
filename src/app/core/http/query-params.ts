import { HttpParams } from '@angular/common/http';
import { PageRequest } from '../models';

/**
 * Converte os filtros e a paginação de uma listagem em `HttpParams`, no formato da API:
 * `?page=1&size=20&sort=createdAt,desc&status=ACTIVE`. Valores vazios não são enviados, para a
 * API aplicar o padrão dela.
 */
export function toQueryParams<F extends string>(query: PageRequest<F>): HttpParams {
  let params = new HttpParams();

  for (const [key, value] of Object.entries(query)) {
    if (key === 'sort') {
      continue;
    }
    if (typeof value === 'string' ? value.trim() !== '' : typeof value === 'number') {
      params = params.set(key, String(value).trim());
    }
  }

  if (query.sort) {
    params = params.set('sort', `${query.sort.field},${query.sort.direction}`);
  }
  return params;
}
