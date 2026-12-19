import { IsoDateTime } from '../../core/models';

const pad = (value: number) => String(value).padStart(2, '0');

/** Data local no formato do `<input type="date">` (`aaaa-mm-dd`). */
function toInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Hoje, no fuso do navegador, no formato do `<input type="date">`. */
export function todayInputValue(): string {
  return toInputValue(new Date());
}

/** Instante da API → dia local para o `<input type="date">`; vazio quando não há prazo. */
export function toDateInputValue(value: IsoDateTime | null): string {
  return value ? toInputValue(new Date(value)) : '';
}

/**
 * Dia escolhido no formulário → instante enviado à API: o fim daquele dia no fuso do usuário.
 * Assim "prazo hoje" vale até 23:59 de hoje, e não já venceu à meia-noite.
 */
export function endOfLocalDay(value: string): IsoDateTime | null {
  if (!value) {
    return null;
  }
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year!, month! - 1, day!, 23, 59, 59, 999).toISOString();
}
