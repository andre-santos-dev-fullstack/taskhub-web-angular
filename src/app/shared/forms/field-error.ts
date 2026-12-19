import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';
import { validationMessage } from './form-errors';

/**
 * Mensagem de erro de um campo, exibida depois que o usuário passou por ele (ou tentou enviar o
 * formulário). Use o mesmo `id` no `aria-describedby` do campo, para o leitor de tela ler a
 * mensagem junto com ele.
 *
 * `<input formControlName="email" aria-describedby="email-error" />`
 * `<app-field-error id="email-error" [control]="form.controls.email" />`
 */
@Component({
  selector: 'app-field-error',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message(); as text) {
      <div class="invalid-feedback d-block">{{ text }}</div>
    }
  `,
})
export class FieldError {
  readonly control = input.required<AbstractControl>();

  protected readonly message = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) =>
        control.events.pipe(
          startWith(null),
          map(() =>
            control.invalid && control.touched ? validationMessage(control.errors) : null,
          ),
        ),
      ),
    ),
    { initialValue: null },
  );
}
