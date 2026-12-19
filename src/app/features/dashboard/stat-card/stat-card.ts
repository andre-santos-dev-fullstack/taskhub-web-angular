import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppIcon } from '../../../shared/icons';
import { BadgeTone } from '../../../shared/labels';

/** Indicador do dashboard: ícone, rótulo, número e uma linha de contexto. */
@Component({
  selector: 'app-stat-card',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="icon" [class]="'badge-soft-' + tone()" aria-hidden="true">
      <svg [lucideIcon]="icon()" [size]="20"></svg>
    </div>
    <div class="body">
      <p class="label">{{ label() }}</p>
      <p class="value tnum">{{ value() }}</p>
      @if (hint(); as text) {
        <p class="hint">{{ text }}</p>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: flex-start;
      gap: var(--th-space-3);
      height: 100%;
      padding: var(--th-space-4);
      border: 1px solid var(--th-color-border);
      border-radius: var(--th-radius-lg);
      background-color: var(--th-color-surface);
      box-shadow: var(--th-shadow-sm);
    }

    .icon {
      display: inline-flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      height: 2.5rem;
      border-radius: var(--th-radius);
    }

    .body {
      min-width: 0;
    }

    p {
      margin: 0;
    }

    .label {
      color: var(--th-color-text-muted);
      font-size: var(--th-font-size-sm);
      font-weight: var(--th-font-weight-medium);
    }

    .value {
      font-family: var(--th-font-heading);
      font-size: 1.75rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .hint {
      margin-top: var(--th-space-1);
      color: var(--th-color-text-muted);
      font-size: var(--th-font-size-xs);
    }
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly icon = input.required<AppIcon>();
  readonly tone = input<BadgeTone>('primary');
  readonly hint = input<string>();
}
