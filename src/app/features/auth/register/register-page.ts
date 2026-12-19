import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { finalize } from 'rxjs';
import { AuthService, HOME_ROUTE } from '../../../core/auth/auth.service';
import { asApiError } from '../../../core/http/api-error';
import { USER_LIMITS } from '../../../core/models';
import { Button } from '../../../shared/components/button/button';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { FieldError } from '../../../shared/forms/field-error';
import { applyServerErrors, setServerError } from '../../../shared/forms/form-errors';
import { PasswordToggle } from '../../../shared/forms/password-toggle';
import { matchField, PASSWORD_RULES, strongPassword } from '../../../shared/forms/validators';
import { ICONS } from '../../../shared/icons';

/** Código da API para e-mail já cadastrado (409). */
const EMAIL_IN_USE = 'user.email_in_use';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, Button, FieldError, PasswordToggle],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly limits = USER_LIMITS;
  protected readonly icons = ICONS;
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      name: ['', [Validators.required, Validators.maxLength(USER_LIMITS.nameMaxLength)]],
      email: [
        '',
        [Validators.required, Validators.email, Validators.maxLength(USER_LIMITS.emailMaxLength)],
      ],
      password: ['', [Validators.required, strongPassword]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: matchField('password', 'confirmPassword') },
  );

  private readonly password = toSignal(this.form.controls.password.valueChanges, {
    initialValue: '',
  });

  /** Checklist das regras de senha, atualizado enquanto o usuário digita. */
  protected readonly passwordRules = computed(() =>
    PASSWORD_RULES.map((rule) => ({ label: rule.label, met: rule.test(this.password()) })),
  );

  protected submit(): void {
    this.formError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.form.getRawValue();
    this.submitting.set(true);

    this.auth
      .register({ name: name.trim(), email, password })
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (user) => {
          this.toast.success(`Conta criada. Boas-vindas, ${user.name}!`);
          void this.router.navigateByUrl(HOME_ROUTE);
        },
        error: (failure: unknown) => {
          const error = asApiError(failure);
          if (error.code === EMAIL_IN_USE) {
            setServerError(this.form.controls.email, error.message);
          } else if (!applyServerErrors(this.form, error)) {
            this.formError.set(error.message);
          }
        },
      });
  }
}
