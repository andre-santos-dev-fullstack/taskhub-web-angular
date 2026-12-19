import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ICONS } from '../../icons';

/**
 * Marca do TaskHub, no padrão do TaskHub Vue: check duplo sobre um quadrado em degradê coral,
 * seguido do nome. `tone="light"` é para fundo escuro ou de marca (painel da tela de login).
 */
@Component({
  selector: 'app-brand-logo',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-light]': "tone() === 'light'" },
  template: `
    <span class="mark" aria-hidden="true">
      <svg [lucideIcon]="icon" [size]="18" [strokeWidth]="2.5"></svg>
    </span>
    <span class="name">TaskHub</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--th-space-2);
      color: var(--th-color-text);
    }

    :host(.is-light) {
      color: var(--th-color-on-dark);
    }

    .mark {
      display: inline-grid;
      flex-shrink: 0;
      place-items: center;
      width: 2rem;
      height: 2rem;
      border-radius: var(--th-radius);
      background: linear-gradient(135deg, var(--th-color-brand), var(--th-color-primary));
      color: var(--th-color-on-dark);
    }

    // No painel coral do login, o quadrado precisa de contorno para não sumir no fundo.
    :host(.is-light) .mark {
      box-shadow: 0 0 0 2px var(--th-color-on-dark);
    }

    .name {
      font-family: var(--th-font-heading);
      font-size: 1.125rem;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
  `,
})
export class BrandLogo {
  readonly tone = input<'dark' | 'light'>('dark');

  protected readonly icon = ICONS.brand;
}
