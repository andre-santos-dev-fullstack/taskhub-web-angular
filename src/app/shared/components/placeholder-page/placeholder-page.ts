import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ICONS } from '../../icons';
import { EmptyState } from '../empty-state/empty-state';
import { PageHeader } from '../page-header/page-header';

/**
 * Página provisória das rotas cujas telas ainda não foram construídas.
 *
 * Recebe `heading` e `stage` pelo `data` da rota (graças a `withComponentInputBinding`). Cada rota
 * deixa de usá-la quando a tela real entra; quando nenhuma usar mais, este componente deve ser
 * apagado.
 */
@Component({
  selector: 'app-placeholder-page',
  imports: [PageHeader, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [heading]="heading()" />
    <div class="card">
      <app-empty-state
        [icon]="icon"
        heading="Em construção"
        [message]="'Esta tela entra na Etapa ' + stage() + ' do projeto.'"
      />
    </div>
  `,
})
export class PlaceholderPage {
  readonly heading = input.required<string>();
  readonly stage = input.required<number>();

  protected readonly icon = ICONS.construction;
}
