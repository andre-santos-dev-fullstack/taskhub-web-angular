import { FormControl, FormGroup } from '@angular/forms';
import { ApiError } from '../../core/http/api-error';
import { applyServerErrors, validationMessage } from './form-errors';
import { matchField, strongPassword } from './validators';

describe('strongPassword', () => {
  const check = (value: string) => strongPassword(new FormControl(value));

  it('aceita senha com maiúscula, minúscula, dígito e 8+ caracteres', () => {
    expect(check('Segredo123')).toBeNull();
    expect(check('')).toBeNull(); // vazio é assunto do `required`
  });

  it('lista as regras que faltam', () => {
    expect(check('segredo')).toEqual({
      strongPassword: { failed: ['minLength', 'uppercase', 'digit'], tooLong: false },
    });
  });

  it('conta bytes, não caracteres: 72 letras acentuadas passam do limite do BCrypt', () => {
    const accented = 'Aa1' + 'é'.repeat(69); // 72 caracteres, 141 bytes

    expect(check(accented)).toEqual({ strongPassword: { failed: [], tooLong: true } });
  });
});

describe('matchField', () => {
  function form(password: string, confirmation: string) {
    return new FormGroup(
      { password: new FormControl(password), confirm: new FormControl(confirmation) },
      { validators: matchField('password', 'confirm') },
    );
  }

  it('marca a confirmação quando difere e limpa quando volta a conferir', () => {
    const group = form('Segredo123', 'Segredo12');
    expect(group.controls.confirm.hasError('mismatch')).toBe(true);

    group.controls.confirm.setValue('Segredo123');
    expect(group.controls.confirm.errors).toBeNull();
  });
});

describe('erros vindos da API', () => {
  it('leva as mensagens por campo para os controles e passa a exibi-las', () => {
    const group = new FormGroup({ name: new FormControl('x'), email: new FormControl('y') });
    const error = new ApiError(400, 'validation_failed', 'Inválido', {
      name: ['não pode estar em branco'],
      campoInexistente: ['ignorado'],
    });

    expect(applyServerErrors(group, error)).toBe(true);
    expect(validationMessage(group.controls.name.errors)).toBe('não pode estar em branco');
    expect(group.controls.name.touched).toBe(true);
    expect(group.controls.email.errors).toBeNull();
  });

  it('devolve false quando nenhuma mensagem casa com um campo', () => {
    const group = new FormGroup({ name: new FormControl('x') });

    expect(applyServerErrors(group, new ApiError(401, null, 'Falhou'))).toBe(false);
  });
});
