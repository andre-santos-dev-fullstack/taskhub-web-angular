import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { firstValueFrom } from 'rxjs';
import { asApiError } from '../../../core/http/api-error';
import {
  isClosed,
  isOverdue,
  SortDirection,
  Task,
  TASK_STATUS_TRANSITIONS,
  TaskListQuery,
  TaskPriority,
  TaskSortField,
  TaskStatus,
} from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { Button } from '../../../shared/components/button/button';
import { ConfirmService } from '../../../shared/components/confirm-dialog/confirm.service';
import { DataColumn } from '../../../shared/components/data-table/data-column';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { Loading } from '../../../shared/components/loading/loading';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { ICONS } from '../../../shared/icons';
import { keepLastValue } from '../../../shared/utils/keep-last-value';
import { searchBox } from '../../../shared/utils/search-box';
import { TASK_PRIORITY, TASK_STATUS } from '../../../shared/labels';

const PAGE_SIZE = 10;

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Mais recentes' },
  { value: 'dueDate,asc', label: 'Prazo mais próximo' },
  { value: 'priority,desc', label: 'Maior prioridade' },
  { value: 'status,asc', label: 'Status (fluxo)' },
  { value: 'title,asc', label: 'Título (A–Z)' },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]['value'];
const DEFAULT_SORT: SortValue = 'createdAt,desc';

const toOptions = <K extends string>(labels: Record<K, { label: string }>) =>
  (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value].label }));

const STATUS_OPTIONS = toOptions(TASK_STATUS);
const PRIORITY_OPTIONS = toOptions(TASK_PRIORITY);

/**
 * Tarefas de um projeto. A API só lista tarefas dentro de um projeto, então a tela trabalha a
 * partir do projeto selecionado; sem `?project=`, escolhe o primeiro projeto ativo. Filtros,
 * ordenação e página ficam na URL, como na lista de projetos.
 *
 * Status e prioridade mudam direto na linha (PATCH próprios na API). O seletor de status só
 * oferece as transições que a API aceita.
 */
@Component({
  selector: 'app-task-list-page',
  imports: [
    DatePipe,
    RouterLink,
    LucideDynamicIcon,
    Button,
    DataColumn,
    DataTable,
    EmptyState,
    Loading,
    PageHeader,
  ],
  templateUrl: './task-list-page.html',
  styleUrl: './task-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskListPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  // Parâmetros da URL.
  readonly project = input<string>();
  readonly page = input<string>();
  readonly search = input<string>();
  readonly status = input<string>();
  readonly priority = input<string>();
  readonly sort = input<string>();

  protected readonly icons = ICONS;
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly priorityOptions = PRIORITY_OPTIONS;
  protected readonly trackById = (task: Task) => task.id;

  /** Projetos para o seletor (todos: tarefas de projeto arquivado continuam consultáveis). */
  protected readonly projects = rxResource({ stream: () => this.projectService.listAll() });

  protected readonly selectedProject = computed(() =>
    this.projects.value()?.find((project) => project.id === this.project()),
  );

  protected readonly currentStatus = computed(() => this.pick(this.status(), TASK_STATUS));
  protected readonly currentPriority = computed(() => this.pick(this.priority(), TASK_PRIORITY));
  protected readonly currentSort = computed((): SortValue => {
    const sort = this.sort();
    return SORT_OPTIONS.find((option) => option.value === sort)?.value ?? DEFAULT_SORT;
  });
  protected readonly hasFilters = computed(
    () => !!this.search()?.trim() || !!this.currentStatus() || !!this.currentPriority(),
  );

  private readonly query = computed((): (TaskListQuery & { projectId: string }) | undefined => {
    const projectId = this.selectedProject()?.id;
    if (!projectId) {
      return undefined; // sem projeto válido, a lista nem é pedida
    }
    const [field, direction] = this.currentSort().split(',') as [TaskSortField, SortDirection];
    return {
      projectId,
      page: Math.max(1, Number.parseInt(this.page() ?? '', 10) || 1),
      size: PAGE_SIZE,
      search: this.search()?.trim() || undefined,
      status: this.currentStatus() ?? undefined,
      priority: this.currentPriority() ?? undefined,
      sort: { field, direction },
    };
  });

  protected readonly tasks = rxResource({
    params: () => this.query(),
    stream: ({ params: { projectId, ...query } }) => this.taskService.list(projectId, query),
  });

  /** Página na tela: a última carregada fica, esmaecida, enquanto a próxima chega. */
  protected readonly visiblePage = keepLastValue(this.tasks);

  protected readonly errorMessage = computed(() => {
    const error = this.tasks.error() ?? this.projects.error();
    return error ? asApiError(error).message : null;
  });

  /** Tarefas com uma mudança de status, prioridade ou exclusão em andamento. */
  protected readonly saving = signal<ReadonlySet<string>>(new Set());

  /** Instante de referência para "atrasada", renovado a cada carga da lista. */
  private readonly loadedAt = computed(() => (this.tasks.value() ? Date.now() : 0));

  protected readonly searchBox = searchBox(this.search, (term) =>
    this.updateQuery({ search: term, page: null }),
  );

  constructor() {
    // Sem projeto (ou com um que não existe mais) na URL: escolhe o primeiro ativo.
    effect(() => {
      const projects = this.projects.value();
      if (!projects?.length || this.selectedProject()) {
        return;
      }
      const fallback = projects.find((project) => project.status === 'ACTIVE') ?? projects[0]!;
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { project: fallback.id },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });
  }

  protected statusChoices(task: Task): TaskStatus[] {
    return [task.status, ...TASK_STATUS_TRANSITIONS[task.status]];
  }

  protected isClosed(task: Task): boolean {
    return isClosed(task.status);
  }

  protected isOverdue(task: Task): boolean {
    return isOverdue(task, this.loadedAt());
  }

  protected statusLabel(status: TaskStatus): string {
    return TASK_STATUS[status].label;
  }

  protected onProjectChange(projectId: string): void {
    this.updateQuery({ project: projectId, page: null });
  }

  protected onFilterChange(name: 'status' | 'priority', value: string): void {
    this.updateQuery({ [name]: value || null, page: null });
  }

  protected onSortChange(sort: string): void {
    this.updateQuery({ sort: sort === DEFAULT_SORT ? null : sort, page: null });
  }

  protected goToPage(page: number): void {
    this.updateQuery({ page: page === 1 ? null : page });
  }

  protected clearFilters(): void {
    this.searchBox.clear();
    this.updateQuery({ search: null, status: null, priority: null, page: null });
  }

  protected changeStatus(task: Task, select: HTMLSelectElement): void {
    const status = select.value as TaskStatus;
    void this.save(
      task,
      select,
      'status',
      () => this.taskService.changeStatus(task.projectId, task.id, status),
      `Tarefa movida para "${TASK_STATUS[status].label}".`,
    );
  }

  protected changePriority(task: Task, select: HTMLSelectElement): void {
    const priority = select.value as TaskPriority;
    void this.save(
      task,
      select,
      'priority',
      () => this.taskService.changePriority(task.projectId, task.id, priority),
      `Prioridade alterada para ${TASK_PRIORITY[priority].label.toLowerCase()}.`,
    );
  }

  protected async delete(task: Task): Promise<void> {
    const confirmed = await this.confirm.ask({
      heading: 'Excluir tarefa?',
      message: `"${task.title}" deixa de aparecer no projeto.`,
      confirmLabel: 'Excluir tarefa',
      tone: 'danger',
    });
    if (!confirmed) {
      return;
    }

    this.markSaving(task.id, true);
    try {
      await firstValueFrom(this.taskService.delete(task.projectId, task.id));
      this.toast.success('Tarefa excluída.');
      const current = this.tasks.value();
      if (current && current.items.length === 1 && current.page > 1) {
        this.goToPage(current.page - 1);
      } else {
        this.tasks.reload();
      }
    } catch (failure) {
      this.toast.error(asApiError(failure).message);
    } finally {
      this.markSaving(task.id, false);
    }
  }

  /**
   * Aplica uma mudança da linha (PATCH de status ou prioridade).
   *
   * Deu certo:
   * - a lista está carregando outra página ou filtro: não toca nela; a carga em andamento já trará
   *   o dado novo (mexer no valor local cancelaria essa carga);
   * - o campo alterado é o filtro ou a ordenação ativos: recarrega, porque a tarefa pode ter saído
   *   do filtro ou mudado de posição;
   * - senão: troca só a linha pela resposta da API (com a urgência recalculada).
   *
   * Falhou (ex.: 409 de transição): avisa e devolve o seletor ao valor anterior, que o Angular não
   * redesenharia sozinho porque o dado não mudou.
   */
  private async save(
    task: Task,
    select: HTMLSelectElement,
    field: 'status' | 'priority',
    request: () => ReturnType<TaskService['changeStatus']>,
    successMessage: string,
  ): Promise<void> {
    const previous = task[field];
    this.markSaving(task.id, true);
    try {
      const updated = await firstValueFrom(request());
      this.toast.success(successMessage);

      if (this.tasks.isLoading()) {
        return;
      }
      const filtered = field === 'status' ? this.currentStatus() : this.currentPriority();
      if (filtered || this.currentSort().startsWith(`${field},`)) {
        this.tasks.reload();
      } else {
        this.tasks.update(
          (page) =>
            page && {
              ...page,
              items: page.items.map((item) => (item.id === updated.id ? updated : item)),
            },
        );
      }
    } catch (failure) {
      select.value = previous;
      this.toast.error(asApiError(failure).message);
    } finally {
      this.markSaving(task.id, false);
    }
  }

  private markSaving(taskId: string, saving: boolean): void {
    this.saving.update((ids) => {
      const next = new Set(ids);
      if (saving) {
        next.add(taskId);
      } else {
        next.delete(taskId);
      }
      return next;
    });
  }

  private pick<K extends string>(value: string | undefined, labels: Record<K, unknown>): K | null {
    // hasOwn, e não `in`: "toString" e outros nomes herdados não são valores válidos.
    return value !== undefined && Object.hasOwn(labels, value) ? (value as K) : null;
  }

  private updateQuery(changes: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: changes,
      queryParamsHandling: 'merge',
    });
  }
}
