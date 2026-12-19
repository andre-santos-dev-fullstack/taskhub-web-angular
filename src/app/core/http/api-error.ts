import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from '../models';

/**
 * Falha de uma chamada à API, já normalizada. É o único tipo de erro que os serviços entregam
 * aos componentes: ninguém fora de `core/http` lida com `HttpErrorResponse`.
 */
export class ApiError extends Error {
  constructor(
    /** Status HTTP; 0 quando a API não respondeu (rede, CORS, servidor fora). */
    readonly status: number,
    /** Código estável da API (`code` do ProblemDetails), quando houver. */
    readonly code: string | null,
    message: string,
    /** Mensagens por campo, nas falhas de validação (400). */
    readonly fieldErrors: Readonly<Record<string, readonly string[]>> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Mensagem quando a API não traz `detail` utilizável. */
const FALLBACK_MESSAGES: Readonly<Record<number, string>> = {
  0: 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
  400: 'Os dados enviados são inválidos.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para esta ação.',
  404: 'O recurso não foi encontrado ou foi excluído.',
  409: 'A operação conflita com o estado atual do recurso.',
};

const SERVER_ERROR_MESSAGE = 'Erro interno no servidor. Tente novamente em instantes.';

/**
 * Garante um {@link ApiError} no `error` de uma assinatura. O interceptor já converte as falhas
 * HTTP; isto cobre o resto (ex.: exceção no próprio código), sem esconder o erro original.
 */
export function asApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  console.error(error);
  return new ApiError(-1, null, 'Algo deu errado. Tente novamente.');
}

function isProblemDetails(body: unknown): body is ProblemDetails {
  return typeof body === 'object' && body !== null && 'status' in body && 'title' in body;
}

/**
 * Converte a resposta de erro em {@link ApiError}.
 *
 * O `detail` da API (em português) é preferido, porque é o texto mais específico. A exceção é
 * 5xx: ali o `detail` pode descrever falha interna, e o usuário recebe uma mensagem genérica.
 */
export function toApiError(response: HttpErrorResponse): ApiError {
  const problem = isProblemDetails(response.error) ? response.error : null;
  const status = response.status;

  const message =
    status >= 500
      ? SERVER_ERROR_MESSAGE
      : (problem?.detail ?? FALLBACK_MESSAGES[status] ?? SERVER_ERROR_MESSAGE);

  return new ApiError(status, problem?.code ?? null, message, problem?.errors ?? {});
}
