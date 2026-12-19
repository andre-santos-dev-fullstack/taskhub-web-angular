import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Botão com estado de carregamento. Aplicado ao `<button>` nativo, que mantém foco, teclado e
 * `type`; a aparência continua nas classes do Bootstrap.
 *
 * `<button appButton type="submit" class="btn btn-primary" [loading]="saving()">Salvar</button>`
 *
 * Carregando, o botão fica desabilitado (evita envio duplo) e anuncia `aria-busy`.
 */
@Component({
  // Seletor de atributo de propósito: o elemento continua sendo o <button> nativo.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[appButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[disabled]': 'disabled() || loading()',
    '[attr.aria-busy]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
    }
    <ng-content />
  `,
})
export class Button {
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}
