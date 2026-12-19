import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  contentChild,
  effect,
  signal,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ICONS } from '../icons';

/**
 * Botão de mostrar/ocultar a senha, em volta de um `<input type="password">` comum. O input
 * continua sendo do formulário (formControlName, validação, autocomplete); aqui só o `type` muda.
 *
 * `<app-password-toggle><input class="form-control" type="password" ... /></app-password-toggle>`
 */
@Component({
  selector: 'app-password-toggle',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content />
    <button
      type="button"
      class="toggle"
      [attr.aria-label]="visible() ? 'Ocultar senha' : 'Mostrar senha'"
      [attr.aria-pressed]="visible()"
      (click)="visible.set(!visible())"
    >
      <svg [lucideIcon]="icon()" [size]="18"></svg>
    </button>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
    }

    .toggle {
      position: absolute;
      top: 50%;
      right: var(--th-space-2);
      display: inline-flex;
      padding: var(--th-space-1);
      border: 0;
      border-radius: var(--th-radius-sm);
      background: transparent;
      color: var(--th-color-text-muted);
      transform: translateY(-50%);

      &:hover {
        color: var(--th-color-text);
      }
    }
  `,
})
export class PasswordToggle {
  /** O `<input #passwordInput>` projetado; referência de template em elemento é um ElementRef. */
  private readonly input = contentChild.required<ElementRef<HTMLInputElement>>('passwordInput');

  protected readonly visible = signal(false);
  protected readonly icon = computed(() =>
    this.visible() ? ICONS.hidePassword : ICONS.showPassword,
  );

  constructor() {
    effect(() => {
      this.input().nativeElement.type = this.visible() ? 'text' : 'password';
    });
  }
}
