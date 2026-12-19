import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Item da barra: número de página ou reticências entre faixas. */
export type PageItem = number | 'gap';

/**
 * Páginas exibidas: a primeira, a última e a atual com uma vizinha de cada lado; o resto vira
 * reticências. Ex.: página 6 de 12 → 1 … 5 6 7 … 12.
 */
export function pageItems(current: number, total: number): PageItem[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);

  const items: PageItem[] = [];
  for (const page of sorted) {
    const previous = items.at(-1);
    if (typeof previous === 'number' && page - previous === 2) {
      items.push(previous + 1); // buraco de uma página só: mostra o número em vez de "…"
    } else if (typeof previous === 'number' && page - previous > 2) {
      items.push('gap');
    }
    items.push(page);
  }
  return items;
}

/** Paginação das listagens. Páginas começam em 1, como na API. */
@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="summary tnum" aria-live="polite">
      @if (totalItems() === 0) {
        Nenhum resultado
      } @else {
        Mostrando {{ firstItem() }}–{{ lastItem() }} de {{ totalItems() }}
      }
    </p>

    @if (totalPages() > 1) {
      <nav [attr.aria-label]="label()">
        <ul class="pagination pagination-sm mb-0">
          <li class="page-item" [class.disabled]="page() <= 1">
            <button
              type="button"
              class="page-link"
              [disabled]="page() <= 1"
              (click)="go(page() - 1)"
            >
              Anterior
            </button>
          </li>
          @for (item of items(); track $index) {
            @if (item === 'gap') {
              <li class="page-item disabled" aria-hidden="true">
                <span class="page-link">…</span>
              </li>
            } @else {
              <li class="page-item" [class.active]="item === page()">
                <button
                  type="button"
                  class="page-link"
                  [attr.aria-current]="item === page() ? 'page' : null"
                  [attr.aria-label]="'Página ' + item"
                  (click)="go(item)"
                >
                  {{ item }}
                </button>
              </li>
            }
          }
          <li class="page-item" [class.disabled]="page() >= totalPages()">
            <button
              type="button"
              class="page-link"
              [disabled]="page() >= totalPages()"
              (click)="go(page() + 1)"
            >
              Próxima
            </button>
          </li>
        </ul>
      </nav>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--th-space-3);
    }

    .summary {
      margin: 0;
      color: var(--th-color-text-muted);
      font-size: var(--th-font-size-sm);
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly totalItems = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly label = input('Paginação');
  readonly pageChange = output<number>();

  protected readonly items = computed(() => pageItems(this.page(), this.totalPages()));
  protected readonly firstItem = computed(() => (this.page() - 1) * this.size() + 1);
  protected readonly lastItem = computed(() =>
    Math.min(this.page() * this.size(), this.totalItems()),
  );

  protected go(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.page()) {
      this.pageChange.emit(page);
    }
  }
}
