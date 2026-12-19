import { DatePipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { asApiError } from '../../core/http/api-error';
import { Button } from '../../shared/components/button/button';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { Loading } from '../../shared/components/loading/loading';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { ICONS } from '../../shared/icons';
import { plural } from '../../shared/utils/plural';
import { DashboardDataService } from './dashboard-data.service';
import { StatCard } from './stat-card/stat-card';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    DatePipe,
    PercentPipe,
    RouterLink,
    LucideDynamicIcon,
    Button,
    EmptyState,
    Loading,
    PageHeader,
    StatusBadge,
    StatCard,
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly authState = inject(AuthStateService);
  private readonly data = inject(DashboardDataService);

  protected readonly icons = ICONS;
  protected readonly summary = rxResource({ stream: () => this.data.load() });

  protected readonly errorMessage = computed(() => {
    const error = this.summary.error();
    return error ? asApiError(error).message : null;
  });

  protected readonly greeting = computed(() => {
    const firstName = this.authState.user()?.name.split(/\s+/)[0];
    return firstName ? `Olá, ${firstName}` : 'Dashboard';
  });

  /** ADMIN enxerga os projetos de todos os usuários; os números refletem isso. */
  protected readonly subtitle = computed(() =>
    this.authState.isAdmin()
      ? 'Visão de administrador: os números incluem os projetos de todos os usuários.'
      : 'Resumo dos seus projetos e tarefas.',
  );

  protected readonly plural = plural;
}
