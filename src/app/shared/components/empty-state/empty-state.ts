import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppIcon, ICONS } from '../../icons';

/**
 * Estado vazio ou de exceção: ícone, título, mensagem e ações projetadas
 * (`<app-empty-state heading="Nenhum projeto"><a ...>Criar</a></app-empty-state>`).
 */
@Component({
  selector: 'app-empty-state',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="icon" aria-hidden="true">
      <svg [lucideIcon]="icon()" [size]="28"></svg>
    </div>
    <h2 class="heading">{{ heading() }}</h2>
    @if (message(); as text) {
      <p class="message">{{ text }}</p>
    }
    <div class="actions">
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: var(--th-space-7) var(--th-space-4);
      text-align: center;
    }

    .icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 4rem;
      height: 4rem;
      margin-bottom: var(--th-space-4);
      border-radius: 50%;
      background-color: var(--th-color-primary-subtle);
      color: var(--th-color-primary);
    }

    .heading {
      margin: 0;
      font-size: 1.125rem;
    }

    .message {
      max-width: 28rem;
      margin: var(--th-space-2) 0 0;
      color: var(--th-color-text-muted);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--th-space-2);
      margin-top: var(--th-space-5);
    }

    .actions:empty {
      display: none;
    }
  `,
})
export class EmptyState {
  readonly heading = input.required<string>();
  readonly message = input<string>();
  readonly icon = input<AppIcon>(ICONS.empty);
}
