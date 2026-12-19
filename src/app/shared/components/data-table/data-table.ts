import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, contentChildren, input, output } from '@angular/core';
import { PageResponse } from '../../../core/models';
import { Pagination } from '../pagination/pagination';
import { DataColumn } from './data-column';

/**
 * Tabela paginada das listagens. Cuida do que é igual em todas: contêiner responsivo, cabeçalho,
 * legenda para leitor de tela, esmaecer enquanto recarrega e paginação. No celular, cada linha vira
 * um cartão, com o nome da coluna ao lado do valor (`.table-stack`, em styles/_patterns.scss). O conteúdo de cada
 * coluna vem de um `<ng-template appColumn>`.
 *
 * Os estados sem tabela (carregando, erro, vazio) ficam na tela, porque cada lista tem os seus
 * textos e ações.
 */
@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="table-responsive" [class.is-refreshing]="refreshing()">
      <table class="table table-hover table-stack">
        <caption class="visually-hidden">
          {{
            caption()
          }}
        </caption>
        <thead>
          <tr>
            @for (column of columns(); track $index) {
              <th scope="col" [class]="column.appColumnClass()">
                @if (column.appColumnHeaderHidden()) {
                  <span class="visually-hidden">{{ column.appColumn() }}</span>
                } @else {
                  {{ column.appColumn() }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of page().items; track trackBy()(row)) {
            <tr>
              @for (column of columns(); track $index) {
                <td [class]="column.appColumnClass()" [attr.data-label]="column.appColumn()">
                  <ng-container
                    [ngTemplateOutlet]="column.template"
                    [ngTemplateOutletContext]="{ $implicit: row }"
                  />
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>

    <div class="table-footer">
      <app-pagination
        [label]="'Páginas de ' + caption().toLowerCase()"
        [page]="page().page"
        [size]="page().size"
        [totalItems]="page().totalItems"
        [totalPages]="page().totalPages"
        (pageChange)="pageChange.emit($event)"
      />
    </div>
  `,
  styles: `
    // Recarregando com dados na tela (troca de página ou filtro): esmaece em vez de piscar vazio.
    .is-refreshing {
      opacity: 0.55;
      transition: opacity 0.15s ease;
    }

    .table-footer {
      padding: var(--th-space-3) var(--th-space-5);
      border-top: 1px solid var(--th-color-border);
    }
  `,
})
export class DataTable<T> {
  /** Nome da lista, para a legenda e a navegação da paginação (ex.: "Projetos"). */
  readonly caption = input.required<string>();
  readonly page = input.required<PageResponse<T>>();
  /** Chave estável de cada linha. */
  readonly trackBy = input.required<(row: T) => unknown>();
  readonly refreshing = input(false);
  readonly pageChange = output<number>();

  protected readonly columns = contentChildren<DataColumn<T>>(DataColumn);
}
