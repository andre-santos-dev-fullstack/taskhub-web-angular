import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, asApiError, toApiError } from './api-error';

function response(status: number, error: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error });
}

describe('toApiError', () => {
  it('usa o detail, o code e os erros por campo do ProblemDetails', () => {
    const error = toApiError(
      response(400, {
        type: 'about:blank',
        title: 'Bad Request',
        status: 400,
        detail: 'Um ou mais campos são inválidos.',
        code: 'validation_failed',
        errors: { name: ['não pode estar em branco'] },
      }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.code).toBe('validation_failed');
    expect(error.message).toBe('Um ou mais campos são inválidos.');
    expect(error.fieldErrors).toEqual({ name: ['não pode estar em branco'] });
  });

  it('cai na mensagem padrão do status quando não há ProblemDetails', () => {
    expect(toApiError(response(0)).message).toContain('Não foi possível conectar');
    expect(toApiError(response(403)).message).toContain('permissão');
    expect(toApiError(response(404)).message).toContain('não foi encontrado');
    expect(toApiError(response(409)).message).toContain('conflita');
  });

  it('nunca repassa o detail de um 5xx ao usuário', () => {
    const error = toApiError(
      response(500, { title: 'Internal', status: 500, detail: 'NullPointerException em X' }),
    );

    expect(error.message).toBe('Erro interno no servidor. Tente novamente em instantes.');
  });
});

describe('asApiError', () => {
  it('devolve o próprio ApiError e embrulha qualquer outro erro', () => {
    const apiError = new ApiError(404, null, 'x');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(asApiError(apiError)).toBe(apiError);
    expect(asApiError(new TypeError('boom')).status).toBe(-1);
  });
});
