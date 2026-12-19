/** UUID como serializado pela API (`java.util.UUID`). */
export type Uuid = string;

/** Instante ISO-8601 em UTC como serializado pela API (`java.time.Instant`), ex.: `2026-12-19T14:00:00Z`. */
export type IsoDateTime = string;

/** Direção aceita no parâmetro `sort` (`?sort=campo,asc|desc`). */
export type SortDirection = 'asc' | 'desc';
