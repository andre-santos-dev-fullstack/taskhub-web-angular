import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Indicador de carregamento de uma área da tela, anunciado ao leitor de tela. */
@Component({
  selector: 'app-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status' },
  template: `
    <span class="spinner-border text-primary" aria-hidden="true"></span>
    <span class="label">{{ label() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--th-space-3);
      padding: var(--th-space-7) var(--th-space-4);
      color: var(--th-color-text-muted);
    }
  `,
})
export class Loading {
  readonly label = input('Carregando…');
}
