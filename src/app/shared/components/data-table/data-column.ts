import { Directive, TemplateRef, booleanAttribute, inject, input } from '@angular/core';

export interface DataColumnContext<T> {
  $implicit: T;
}

/**
 * Uma coluna do {@link DataTable}: o template recebe a linha.
 *
 * ```html
 * <ng-template appColumn="Nome" [appColumnOf]="page.items" let-project>{{ project.name }}</ng-template>
 * ```
 *
 * `appColumnOf` só informa o tipo das linhas, para `let-project` chegar tipado ao template
 * (mesma técnica do `ngFor`); os dados continuam vindo do `page` da tabela.
 */
@Directive({ selector: 'ng-template[appColumn]' })
export class DataColumn<T> {
  /** Texto do cabeçalho. */
  readonly appColumn = input.required<string>();
  readonly appColumnOf = input<readonly T[]>([]);
  /** Cabeçalho só para leitor de tela (ex.: coluna de ações). */
  readonly appColumnHeaderHidden = input(false, { transform: booleanAttribute });
  /** Classes da célula e do cabeçalho: alinhamento, `d-none d-md-table-cell` etc. */
  readonly appColumnClass = input('');

  readonly template = inject<TemplateRef<DataColumnContext<T>>>(TemplateRef);

  // Assinatura exigida pelo compilador de templates; os parâmetros só carregam os tipos.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  static ngTemplateContextGuard<T>(
    _directive: DataColumn<T>,
    _context: unknown,
  ): _context is DataColumnContext<T> {
    return true;
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */
}
