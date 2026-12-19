import { SortDirection } from './api.types';

/**
 * Página devolvida pelas listagens (`PageResponse` da API).
 *
 * `page` começa em 1, tanto na resposta quanto no parâmetro `?page=` da requisição.
 */
export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
}

/** Parâmetros comuns de paginação e ordenação. A API aceita um único critério de ordenação. */
export interface PageRequest<F extends string> {
  /** Começa em 1. Padrão da API: 1. */
  page?: number;
  /** Padrão da API: 20; máximo: 100. */
  size?: number;
  sort?: { field: F; direction: SortDirection };
}

/** Teto de `size` imposto pela API (`spring.data.web.pageable.max-page-size`). */
export const MAX_PAGE_SIZE = 100;
