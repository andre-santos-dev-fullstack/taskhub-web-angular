import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { asApiError } from '../../../core/http/api-error';
import {
  Project,
  ProjectListQuery,
  ProjectSortField,
  ProjectStatus,
  SortDirection,
} from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { Button } from '../../../shared/components/button/button';
import { DataColumn } from '../../../shared/components/data-table/data-column';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { Loading } from '../../../shared/components/loading/loading';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { ICONS } from '../../../shared/icons';
import { keepLastValue } from '../../../shared/utils/keep-last-value';
import { searchBox } from '../../../shared/utils/search-box';
import { PROJECT_STATUS } from '../../../shared/labels';
import { ProjectActions } from '../project-actions.service';

const PAGE_SIZE = 10;

/** Opções de ordenação; o valor vai para a URL e para a API como `campo,direção`. */
const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Mais recentes' },
  { value: 'createdAt,asc', label: 'Mais antigos' },
  { value: 'updatedAt,desc', label: 'Atualizados recentemente' },
  { value: 'name,asc', label: 'Nome (A–Z)' },
  { value: 'name,desc', label: 'Nome (Z–A)' },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]['value'];
const DEFAULT_SORT: SortValue = 'createdAt,desc';

function isSortValue(value: string | undefined): value is SortValue {
  return SORT_OPTIONS.some((option) => option.value === value);
}

function isProjectStatus(value: string | undefined): value is ProjectStatus {
  // hasOwn, e não `in`: "toString" e outros nomes herdados não são status.
  return value !== undefined && Object.hasOwn(PROJECT_STATUS, value);
}

/**
 * Lista de projetos. Página, busca, status e ordenação ficam na URL (`?page=2&search=site`):
 * o link pode ser compartilhado e o "voltar" do navegador desfaz um filtro. Os parâmetros chegam
 * como inputs (withComponentInputBinding) e qualquer valor inválido cai no padrão.
 */
@Component({
  selector: 'app-project-list-page',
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
    StatusBadge,
  ],
  templateUrl: './project-list-page.html',
  styleUrl: './project-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly projectService = inject(ProjectService);
  private readonly actions = inject(ProjectActions);

  // Parâmetros da URL.
  readonly page = input<string>();
  readonly search = input<string>();
  readonly status = input<string>();
  readonly sort = input<string>();

  protected readonly icons = ICONS;
  protected readonly trackById = (project: Project) => project.id;
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly statusOptions = Object.entries(PROJECT_STATUS).map(([value, { label }]) => ({
    value,
    label,
  }));

  protected readonly currentStatus = computed(() => {
    const status = this.status();
    return isProjectStatus(status) ? status : null;
  });
  protected readonly currentSort = computed(() => {
    const sort = this.sort();
    return isSortValue(sort) ? sort : DEFAULT_SORT;
  });
  protected readonly hasFilters = computed(
    () => !!this.search()?.trim() || this.currentStatus() !== null,
  );

  private readonly query = computed((): ProjectListQuery => {
    const [field, direction] = this.currentSort().split(',') as [ProjectSortField, SortDirection];
    return {
      page: Math.max(1, Number.parseInt(this.page() ?? '', 10) || 1),
      size: PAGE_SIZE,
      search: this.search()?.trim() || undefined,
      status: this.currentStatus() ?? undefined,
      sort: { field, direction },
    };
  });

  protected readonly projects = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.projectService.list(params),
  });

  /** Página na tela: a última carregada fica, esmaecida, enquanto a próxima chega. */
  protected readonly visiblePage = keepLastValue(this.projects);

  protected readonly errorMessage = computed(() => {
    const error = this.projects.error();
    return error ? asApiError(error).message : null;
  });

  protected readonly searchBox = searchBox(this.search, (term) =>
    this.updateQuery({ search: term, page: null }),
  );

  protected onStatusChange(status: string): void {
    this.updateQuery({ status: status || null, page: null });
  }

  protected onSortChange(sort: string): void {
    this.updateQuery({ sort: sort === DEFAULT_SORT ? null : sort, page: null });
  }

  protected goToPage(page: number): void {
    this.updateQuery({ page: page === 1 ? null : page });
  }

  protected clearFilters(): void {
    this.searchBox.clear();
    this.updateQuery({ search: null, status: null, page: null });
  }

  protected async delete(project: Project): Promise<void> {
    if (!(await this.actions.delete(project))) {
      return;
    }
    // Era o último item de uma página além da primeira: volta uma página em vez de mostrar vazio.
    const current = this.projects.value();
    if (current && current.items.length === 1 && current.page > 1) {
      this.goToPage(current.page - 1);
    } else {
      this.projects.reload();
    }
  }

  /** Atualiza a URL; `null` remove o parâmetro (volta ao padrão). */
  private updateQuery(changes: Params): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: changes,
      queryParamsHandling: 'merge',
    });
  }
}
