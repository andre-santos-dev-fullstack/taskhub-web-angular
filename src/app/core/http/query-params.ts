import { HttpParameterCodec, HttpParams } from '@angular/common/http';
import { PageRequest } from '../models';

/**
 * Codifica como `encodeURIComponent`. O codec padrão do Angular devolve alguns caracteres sem
 * codificar, entre eles o `+`, que o Spring lê como espaço: a busca por "C++" virava "C  ".
 * A vírgula fica legível (`sort=name,asc`), porque é segura na query string.
 */
const STRICT_CODEC: HttpParameterCodec = {
  encodeKey: (key) => encodeURIComponent(key).replace(/%2C/gi, ','),
  encodeValue: (value) => encodeURIComponent(value).replace(/%2C/gi, ','),
  decodeKey: (key) => decodeURIComponent(key),
  decodeValue: (value) => decodeURIComponent(value),
};

/**
 * Converte os filtros e a paginação de uma listagem em `HttpParams`, no formato da API:
 * `?page=1&size=20&sort=createdAt,desc&status=ACTIVE`. Valores vazios não são enviados, para a
 * API aplicar o padrão dela.
 */
export function toQueryParams<F extends string>(query: PageRequest<F>): HttpParams {
  let params = new HttpParams({ encoder: STRICT_CODEC });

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
