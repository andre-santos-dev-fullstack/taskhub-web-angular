import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { USER_LIMITS } from '../../core/models';
import { todayInputValue } from '../utils/dates';

/** Uma regra de composição de senha, com o texto mostrado no checklist do cadastro. */
export interface PasswordRule {
  key: string;
  label: string;
  test: (password: string) => boolean;
}

/**
 * Regras de senha do cadastro, iguais às da API (`StrongPasswordValidator` + `@Size`). Validar
 * aqui só antecipa o feedback: a API confere de novo e é quem decide.
 */
export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    key: 'minLength',
    label: `Ao menos ${USER_LIMITS.passwordMinLength} caracteres`,
    test: (password) => password.length >= USER_LIMITS.passwordMinLength,
  },
  { key: 'uppercase', label: 'Uma letra maiúscula', test: (password) => /\p{Lu}/u.test(password) },
  { key: 'lowercase', label: 'Uma letra minúscula', test: (password) => /\p{Ll}/u.test(password) },
  { key: 'digit', label: 'Um número', test: (password) => /\p{Nd}/u.test(password) },
];

/**
 * O BCrypt aceita até 72 bytes. Acentos ocupam 2 bytes em UTF-8, então 72 caracteres podem
 * passar do limite; a API recusa, e aqui o aviso vem antes.
 */
function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}

/** Senha forte: todas as {@link PASSWORD_RULES} e no máximo 72 bytes. */
export const strongPassword: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: unknown = control.value;
  if (typeof value !== 'string' || value === '') {
    return null;
  }

  const failed = PASSWORD_RULES.filter((rule) => !rule.test(value)).map((rule) => rule.key);
  const tooLong = utf8Length(value) > USER_LIMITS.passwordMaxLength;

  if (failed.length === 0 && !tooLong) {
    return null;
  }
  return { strongPassword: { failed, tooLong } };
};

/**
 * Validador de grupo: o campo `confirmation` precisa repetir `source`. O erro fica no próprio
 * campo de confirmação, onde o usuário vai corrigir.
 */
export function matchField(source: string, confirmation: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const sourceControl = group.get(source);
    const confirmationControl = group.get(confirmation);
    if (!sourceControl || !confirmationControl) {
      return null;
    }

    const mismatch =
      confirmationControl.value !== '' && sourceControl.value !== confirmationControl.value;
    const errors = { ...(confirmationControl.errors ?? {}) };

    if (mismatch) {
      errors['mismatch'] = true;
    } else {
      delete errors['mismatch'];
    }
    // Emite o evento: o campo já notificou a mudança antes deste validador de grupo rodar, e
    // quem exibe a mensagem (FieldError) precisa saber do erro novo. setErrors não reexecuta
    // validadores, então não há laço.
    confirmationControl.setErrors(Object.keys(errors).length > 0 ? errors : null);
    return null;
  };
}

/**
 * Prazo (`aaaa-mm-dd`) não pode ser anterior a hoje, como na API. Hoje é aceito: o prazo vale
 * até o fim do dia (veja `endOfLocalDay`).
 *
 * @param keep valor que continua aceito mesmo no passado: na edição, o prazo que a tarefa já
 *             tem. A API só valida um prazo novo; manter o atual é permitido.
 */
export function notBeforeToday(keep = ''): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: unknown = control.value;
    // Datas no formato aaaa-mm-dd comparam corretamente como texto.
    return typeof value === 'string' && value !== '' && value !== keep && value < todayInputValue()
      ? { pastDate: true }
      : null;
  };
}
