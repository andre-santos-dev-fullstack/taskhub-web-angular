import { EMPTY, Observable, expand, map, reduce } from 'rxjs';
import { MAX_PAGE_SIZE, PageResponse } from '../models';

/**
 * Busca todas as páginas de uma listagem, em sequência, com o maior tamanho de página aceito
 * pela API (100). Serve aos cálculos que precisam do conjunto inteiro, como os indicadores do
 * dashboard; telas de listagem continuam paginando de verdade.
 *
 * @param fetchPage busca uma página (começando em 1) com o tamanho informado
 */
export function fetchAllPages<T>(
  fetchPage: (page: number, size: number) => Observable<PageResponse<T>>,
): Observable<T[]> {
  return fetchPage(1, MAX_PAGE_SIZE).pipe(
    expand((current) => (current.hasNext ? fetchPage(current.page + 1, MAX_PAGE_SIZE) : EMPTY)),
    map((page) => page.items),
    reduce((all, items) => all.concat(items), [] as T[]),
  );
}
