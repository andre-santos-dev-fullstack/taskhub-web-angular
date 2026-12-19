/** Quantidade com a palavra concordando: `plural(1, 'arquivado', 'arquivados')` → "1 arquivado". */
export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
