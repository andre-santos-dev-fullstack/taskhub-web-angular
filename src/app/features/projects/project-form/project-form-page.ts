import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Observable, finalize } from 'rxjs';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { asApiError } from '../../../core/http/api-error';
import { Project, PROJECT_LIMITS, ProjectStatus } from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { Button } from '../../../shared/components/button/button';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { FieldError } from '../../../shared/forms/field-error';
import { applyServerErrors } from '../../../shared/forms/form-errors';
import { ICONS } from '../../../shared/icons';
import { PROJECT_STATUS } from '../../../shared/labels';

/**
 * Criação e edição de projeto. Sem `project` (rota `new`), cria; com ele (rota `:id/edit`,
 * carregado pelo resolver), edita. O status só existe na edição: a API cria todo projeto ativo.
 */
@Component({
  selector: 'app-project-form-page',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, Button, FieldError, PageHeader],
  templateUrl: './project-form-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectFormPage implements HasUnsavedChanges {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly project = input<Project>();

  protected readonly isEdit = computed(() => this.project() !== undefined);
  protected readonly limits = PROJECT_LIMITS;
  protected readonly icons = ICONS;
  protected readonly statusOptions = Object.entries(PROJECT_STATUS).map(([value, { label }]) => ({
    value: value as ProjectStatus,
    label,
  }));
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(PROJECT_LIMITS.nameMaxLength)]],
    description: ['', [Validators.maxLength(PROJECT_LIMITS.descriptionMaxLength)]],
    status: ['ACTIVE' as ProjectStatus],
  });

  private readonly description = toSignal(this.form.controls.description.valueChanges, {
    initialValue: '',
  });
  protected readonly descriptionLength = computed(() => this.description().length);

  /** Para onde "Cancelar" e o "voltar" levam: o detalhe na edição, a lista na criação. */
  protected readonly backLink = computed(() => {
    const project = this.project();
    return project ? ['/projects', project.id] : ['/projects'];
  });

  constructor() {
    effect(() => {
      const project = this.project();
      if (project) {
        this.form.setValue({
          name: project.name,
          description: project.description ?? '',
          status: project.status,
        });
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

    const { name, description, status } = this.form.getRawValue();
    const payload = { name: name.trim(), description: description.trim() || null };
    const project = this.project();

    const request: Observable<Project> = project
      ? this.projectService.update(project.id, { ...payload, status })
      : this.projectService.create(payload);

    this.submitting.set(true);
    request
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (saved) => {
          this.form.markAsPristine(); // já salvo: sair não deve pedir confirmação
          this.toast.success(project ? 'Projeto atualizado.' : 'Projeto criado.');
          void this.router.navigate(['/projects', saved.id]);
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
