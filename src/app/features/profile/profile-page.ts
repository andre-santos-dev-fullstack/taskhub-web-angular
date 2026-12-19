import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { finalize } from 'rxjs';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { HasUnsavedChanges } from '../../core/guards/unsaved-changes.guard';
import { asApiError } from '../../core/http/api-error';
import { USER_LIMITS } from '../../core/models';
import { UserService } from '../../core/services/user.service';
import { Button } from '../../shared/components/button/button';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { ToastService } from '../../shared/components/toast/toast.service';
import { FieldError } from '../../shared/forms/field-error';
import { applyServerErrors } from '../../shared/forms/form-errors';
import { ICONS } from '../../shared/icons';
import { initials } from '../../shared/utils/initials';

/**
 * Perfil do usuário autenticado. Os dados vêm da sessão (relida em `/auth/me` na inicialização);
 * salvar atualiza a sessão, e o novo nome aparece na hora no menu do usuário e no dashboard.
 */
@Component({
  selector: 'app-profile-page',
  imports: [DatePipe, ReactiveFormsModule, LucideDynamicIcon, Button, FieldError, PageHeader],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage implements HasUnsavedChanges {
  private readonly authState = inject(AuthStateService);
  private readonly users = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly user = this.authState.user;
  protected readonly initials = computed(() => initials(this.user()?.name ?? ''));
  protected readonly limits = USER_LIMITS;
  protected readonly icons = ICONS;
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(USER_LIMITS.nameMaxLength)]],
  });

  constructor() {
    // Preenche com o nome atual sempre que a sessão trouxer um usuário novo (ex.: /me relido).
    effect(() => {
      const user = this.user();
      if (user && !this.form.dirty) {
        this.form.setValue({ name: user.name });
      }
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  protected submit(): void {
    this.formError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.users
      .updateProfile({ name: this.form.getRawValue().name.trim() })
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (updated) => {
          this.authState.updateUser(updated);
          this.form.reset({ name: updated.name });
          this.toast.success('Perfil atualizado.');
        },
        error: (failure: unknown) => {
          const error = asApiError(failure);
          if (!applyServerErrors(this.form, error)) {
            this.formError.set(error.message);
          }
        },
      });
  }
}
