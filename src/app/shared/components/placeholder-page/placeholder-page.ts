import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Página provisória das rotas cujas telas ainda não foram construídas.
 *
 * Recebe `stage` pelo `data` da rota (graças a `withComponentInputBinding`). Cada rota deixa de
 * usá-la quando a tela real entra; quando nenhuma usar mais, este componente deve ser apagado.
 */
@Component({
  selector: 'app-placeholder-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container py-5 text-center">
      <h1 class="h4">{{ heading() }}</h1>
      <p class="text-body-secondary mb-0">Tela prevista para a Etapa {{ stage() }}.</p>
    </section>
  `,
})
export class PlaceholderPage {
  readonly heading = input.required<string>();
  readonly stage = input.required<number>();
}
