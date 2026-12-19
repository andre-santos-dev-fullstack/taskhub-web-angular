import { FormControl } from '@angular/forms';
import { notBeforeToday } from '../forms/validators';
import { endOfLocalDay, todayInputValue, toDateInputValue } from './dates';

describe('datas do prazo', () => {
  it('converte o dia escolhido no fim daquele dia, no fuso do navegador', () => {
    const instant = new Date(endOfLocalDay('2026-12-24')!);

    expect([instant.getFullYear(), instant.getMonth(), instant.getDate()]).toEqual([2026, 11, 24]);
    expect([instant.getHours(), instant.getMinutes()]).toEqual([23, 59]);
    expect(endOfLocalDay('')).toBeNull();
  });

  it('faz o caminho de volta: instante da API → dia local do input', () => {
    expect(toDateInputValue(endOfLocalDay('2026-12-24'))).toBe('2026-12-24');
    expect(toDateInputValue(null)).toBe('');
  });
});

describe('notBeforeToday', () => {
  const check = (value: string, keep?: string) => notBeforeToday(keep)(new FormControl(value));

  it('aceita hoje, datas futuras e prazo vazio; recusa o passado', () => {
    expect(check(todayInputValue())).toBeNull();
    expect(check('2999-01-01')).toBeNull();
    expect(check('')).toBeNull();
    expect(check('2000-01-01')).toEqual({ pastDate: true });
  });

  it('na edição, mantém aceito o prazo que a tarefa já tinha, mesmo vencido', () => {
    expect(check('2000-01-01', '2000-01-01')).toBeNull();
    expect(check('2000-01-02', '2000-01-01')).toEqual({ pastDate: true });
  });
});
