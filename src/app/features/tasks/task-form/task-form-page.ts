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
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Observable, finalize } from 'rxjs';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { asApiError } from '../../../core/http/api-error';
import { isClosed, Task, TASK_LIMITS, TaskPriority } from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { Button } from '../../../shared/components/button/button';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { FieldError } from '../../../shared/forms/field-error';
import { applyServerErrors } from '../../../shared/forms/form-errors';
import { notBeforeToday } from '../../../shared/forms/validators';
import { ICONS } from '../../../shared/icons';
import { TASK_PRIORITY } from '../../../shared/labels';
import { endOfLocalDay, todayInputValue, toDateInputValue } from '../../../shared/utils/dates';

/**
 * Criação e edição de tarefa.
 *
 * - Criação (`/tasks/new?project=`): projeto, título, descrição, prioridade e prazo. Só projetos
 *   ativos aparecem: projeto arquivado não recebe tarefas (a API devolve 409).
 * - Edição (`/tasks/:projectId/:taskId/edit`): título, descrição e prazo, como no PUT da API.
 *   Status e prioridade mudam na lista, com endpoints próprios. Tarefa encerrada não é editável.
 */
@Component({
  selector: 'app-task-form-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideDynamicIcon,
    Button,
    FieldError,
    PageHeader,
    StatusBadge,
  ],
  templateUrl: './task-form-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFormPage implements HasUnsavedChanges {
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  /** Edição: carregada pelo taskResolver. */
  readonly task = input<Task>();
  /** Criação: projeto pré-selecionado (`?project=`), vindo da lista de tarefas. */
  readonly project = input<string>();

  protected readonly isEdit = computed(() => this.task() !== undefined);
  protected readonly isLocked = computed(() => {
    const task = this.task();
    return task !== undefined && isClosed(task.status);
  });
  protected readonly limits = TASK_LIMITS;
  protected readonly icons = ICONS;
  protected readonly today = todayInputValue();
  protected readonly priorityOptions = (Object.keys(TASK_PRIORITY) as TaskPriority[]).map(
    (value) => ({ value, label: TASK_PRIORITY[value].label }),
  );
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);

  private readonly projects = rxResource({ stream: () => this.projectService.listAll() });

  /** Seletor da criação: só projetos ativos. Na edição, a tarefa pode ser de um arquivado. */
  protected readonly activeProjects = computed(() =>
    (this.projects.value() ?? []).filter((project) => project.status === 'ACTIVE'),
  );
  protected readonly projectsLoading = computed(() => this.projects.isLoading());

  protected readonly projectName = computed(() => {
    const projectId = this.task()?.projectId;
    return this.projects.value()?.find((project) => project.id === projectId)?.name;
  });

  protected readonly form = inject(NonNullableFormBuilder).group({
    projectId: ['', [Validators.required]],
    title: ['', [Validators.required, Validators.maxLength(TASK_LIMITS.titleMaxLength)]],
    description: ['', [Validators.maxLength(TASK_LIMITS.descriptionMaxLength)]],
    priority: ['MEDIUM' as TaskPriority],
    dueDate: ['', [notBeforeToday()]],
  });

  private readonly description = toSignal(this.form.controls.description.valueChanges, {
    initialValue: '',
  });
  protected readonly descriptionLength = computed(() => this.description().length);

  /** Volta para as tarefas do projeto da tarefa (edição) ou do escolhido (criação). */
  protected readonly backQuery = computed(() => {
    const projectId = this.task()?.projectId ?? this.project();
    return projectId ? { project: projectId } : {};
  });

  constructor() {
    // Edição: preenche com a tarefa. O prazo atual continua aceito mesmo se já venceu.
    effect(() => {
      const task = this.task();
      if (!task) {
        return;
      }
      const dueDate = toDateInputValue(task.dueDate);
      this.form.controls.dueDate.setValidators(notBeforeToday(dueDate));
      this.form.setValue({
        projectId: task.projectId,
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
        dueDate,
      });
      if (isClosed(task.status)) {
        this.form.disable();
      }
    });

    // Criação: pré-seleciona o projeto da URL, se ele estiver entre os ativos.
    effect(() => {
      const preselected = this.project();
      const projects = this.activeProjects();
      if (!this.task() && preselected && projects.some((project) => project.id === preselected)) {
        this.form.controls.projectId.setValue(preselected);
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

    const value = this.form.getRawValue();
    const task = this.task();
    const common = { title: value.title.trim(), description: value.description.trim() || null };

    const request: Observable<Task> = task
      ? this.taskService.update(task.projectId, task.id, {
          ...common,
          // Mesmo dia de antes: reenvia o instante original. A API só valida prazo novo, e o fim
          // do dia recalculado contaria como novo (e já vencido, se a tarefa estiver atrasada).
          dueDate:
            value.dueDate === toDateInputValue(task.dueDate)
              ? task.dueDate
              : endOfLocalDay(value.dueDate),
        })
      : this.taskService.create(value.projectId, {
          ...common,
          priority: value.priority,
          dueDate: endOfLocalDay(value.dueDate),
        });

    this.submitting.set(true);
    request
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (saved) => {
          this.form.markAsPristine(); // já salvo: sair não deve pedir confirmação
          this.toast.success(task ? 'Tarefa atualizada.' : 'Tarefa criada.');
          void this.router.navigate(['/tasks'], { queryParams: { project: saved.projectId } });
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
