/**
 * Corpo de erro da API (RFC 9457 + extensões `code` e `errors`).
 *
 * Toda falha sai nesse formato, venha da validação, da regra de negócio ou do filtro de segurança.
 * O cliente decide pelo `code` (estável), nunca pelo texto de `detail`.
 */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  /** Código estável, ex.: `validation_failed`, `auth.unauthenticated`, `internal_error`. */
  code?: string;
  /** Só em falhas de validação: mensagens por campo (`{ "name": ["..."] }`). */
  errors?: Record<string, string[]>;
}
