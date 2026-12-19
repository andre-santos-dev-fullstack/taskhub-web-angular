import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';
import { ApiError } from '../../core/http/api-error';
import { USER_LIMITS } from '../../core/models';

/** Chave do erro que guarda a mensagem vinda da API para um campo. */
export const SERVER_ERROR_KEY = 'server';

/**
 * Primeira mensagem legível para os erros de um campo, na ordem em que o usuário deve
 * corrigi-los. A mensagem da API tem precedência: ela é a regra que vale.
 */
export function validationMessage(errors: ValidationErrors | null): string | null {
  if (!errors) {
    return null;
  }
  if (typeof errors[SERVER_ERROR_KEY] === 'string') {
    return errors[SERVER_ERROR_KEY];
  }
  if (errors['required']) {
    return 'Campo obrigatório.';
  }
  if (errors['email']) {
    return 'Informe um e-mail válido.';
  }
  if (errors['maxlength']) {
    return `Use no máximo ${errors['maxlength'].requiredLength} caracteres.`;
  }
  if (errors['minlength']) {
    return `Use ao menos ${errors['minlength'].requiredLength} caracteres.`;
  }
  if (errors['strongPassword']) {
    return errors['strongPassword'].tooLong
      ? `A senha passa de ${USER_LIMITS.passwordMaxLength} bytes; acentos ocupam mais de um.`
      : 'A senha não atende aos requisitos abaixo.';
  }
  if (errors['pastDate']) {
    return 'O prazo não pode estar no passado.';
  }
  if (errors['mismatch']) {
    return 'As senhas não conferem.';
  }
  return 'Valor inválido.';
}

/**
 * Leva as mensagens por campo de um 400 da API para os controles do formulário. Devolve `true`
 * se alguma foi aplicada; o chamador mostra a mensagem geral quando nenhuma casou com um campo.
 */
export function applyServerErrors(form: FormGroup, error: ApiError): boolean {
  let applied = false;

  for (const [field, messages] of Object.entries(error.fieldErrors)) {
    const control = form.get(field);
    if (control && messages.length > 0) {
      setServerError(control, messages.join(' '));
      applied = true;
    }
  }
  return applied;
}

/** Marca um campo com uma mensagem vinda da API (ex.: e-mail já cadastrado, num 409). */
export function setServerError(control: AbstractControl, message: string): void {
  control.setErrors({ ...(control.errors ?? {}), [SERVER_ERROR_KEY]: message });
  control.markAsTouched();
}
