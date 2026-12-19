import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Cabeçalho de página: título, subtítulo opcional e ações à direita
 * (`<app-page-header heading="Projetos"><button ...>Novo</button></app-page-header>`).
 */
@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="titles">
      <h1 class="heading">{{ heading() }}</h1>
      @if (subtitle(); as text) {
        <p class="subtitle">{{ text }}</p>
      }
    </div>
    <div class="actions">
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--th-space-4);
      margin-bottom: var(--th-space-5);
    }

    .heading {
      margin: 0;
      font-size: 1.5rem;
    }

    .subtitle {
      margin: var(--th-space-1) 0 0;
      color: var(--th-color-text-muted);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--th-space-2);
    }

    .actions:empty {
      display: none;
    }
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly subtitle = input<string>();
}
