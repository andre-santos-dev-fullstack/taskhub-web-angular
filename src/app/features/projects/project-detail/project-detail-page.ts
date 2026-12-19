import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Project } from '../../../core/models';
import { Button } from '../../../shared/components/button/button';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { ICONS } from '../../../shared/icons';
import { ProjectActions } from '../project-actions.service';

@Component({
  selector: 'app-project-detail-page',
  imports: [DatePipe, RouterLink, LucideDynamicIcon, Button, PageHeader, StatusBadge],
  templateUrl: './project-detail-page.html',
  styleUrl: './project-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailPage {
  private readonly router = inject(Router);
  private readonly actions = inject(ProjectActions);

  /** Carregado pelo projectResolver antes da tela abrir. */
  readonly project = input.required<Project>();

  /** Cópia local: arquivar/reativar atualiza a tela sem recarregar a rota. */
  protected readonly current = linkedSignal(() => this.project());
  protected readonly busy = signal(false);
  protected readonly icons = ICONS;

  protected async toggleArchived(): Promise<void> {
    const updated = await this.actions.toggleArchived(this.current(), this.busy);
    if (updated) {
      this.current.set(updated);
    }
  }

  protected async delete(): Promise<void> {
    if (await this.actions.delete(this.current())) {
      void this.router.navigate(['/projects']);
    }
  }
}
