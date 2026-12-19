import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Marca do TaskHub: símbolo (check sobre quadrado coral) + nome.
 * `tone="light"` é para fundo escuro (sidebar, painel da tela de login).
 */
@Component({
  selector: 'app-brand-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-light]': "tone() === 'light'" },
  template: `
    <svg class="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" />
      <path d="M9 16.5l4.5 4.5L23 11.5" />
    </svg>
    <span class="name">Task<strong>Hub</strong></span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--th-space-2);
      color: var(--th-color-text);
      font-family: var(--th-font-heading);
      font-size: 1.15rem;
      letter-spacing: -0.02em;
    }

    :host(.is-light) {
      color: var(--th-color-on-dark);
    }

    .mark {
      width: 1.75rem;
      height: 1.75rem;
      flex-shrink: 0;

      rect {
        fill: var(--th-color-brand);
      }

      path {
        fill: none;
        stroke: var(--th-color-on-dark);
        stroke-width: 3;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }

    .name {
      font-weight: 600;

      strong {
        font-weight: 800;
      }
    }
  `,
})
export class BrandLogo {
  readonly tone = input<'dark' | 'light'>('dark');
}
