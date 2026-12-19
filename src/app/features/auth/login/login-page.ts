import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { finalize } from 'rxjs';
import { AuthService, safeReturnUrl } from '../../../core/auth/auth.service';
import { asApiError } from '../../../core/http/api-error';
import { USER_LIMITS } from '../../../core/models';
import { Button } from '../../../shared/components/button/button';
import { FieldError } from '../../../shared/forms/field-error';
import { applyServerErrors } from '../../../shared/forms/form-errors';
import { PasswordToggle } from '../../../shared/forms/password-toggle';
import { ICONS } from '../../../shared/icons';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, Button, FieldError, PasswordToggle],
  templateUrl: './login-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Destino depois de entrar, vindo do guard ou da expiração da sessão (`?returnUrl=`). */
  readonly returnUrl = input<string>();

  protected readonly limits = USER_LIMITS;
  protected readonly icons = ICONS;
  protected readonly submitting = signal(false);
  /** Falha que não pertence a um campo (credenciais inválidas, API fora do ar). */
  protected readonly formError = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: [
      '',
      [Validators.required, Validators.email, Validators.maxLength(USER_LIMITS.emailMaxLength)],
    ],
    password: ['', [Validators.required, Validators.maxLength(USER_LIMITS.passwordMaxLength)]],
  });

  protected submit(): void {
    this.formError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.auth
      .login(this.form.getRawValue())
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => void this.router.navigateByUrl(safeReturnUrl(this.returnUrl())),
        error: (failure: unknown) => {
          const error = asApiError(failure);
          if (!applyServerErrors(this.form, error)) {
            this.formError.set(error.message);
          }
        },
      });
  }
}
