import { Injectable, WritableSignal, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { asApiError } from '../../core/http/api-error';
import { Project } from '../../core/models';
import { ProjectService } from '../../core/services/project.service';
import { ConfirmService } from '../../shared/components/confirm-dialog/confirm.service';
import { ToastService } from '../../shared/components/toast/toast.service';

/**
 * Ações sobre um projeto usadas em mais de uma tela (lista e detalhe), com confirmação e aviso
 * de resultado. Cada método devolve o desfecho para a tela decidir o que recarregar ou para onde
 * navegar; erros já foram avisados ao usuário.
 */
@Injectable({ providedIn: 'root' })
export class ProjectActions {
  private readonly projects = inject(ProjectService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  /** Pede confirmação e exclui. `true` se o projeto foi excluído. */
  async delete(project: Project): Promise<boolean> {
    const confirmed = await this.confirm.ask({
      heading: 'Excluir projeto?',
      message: `"${project.name}" e todas as tarefas dele deixam de aparecer no TaskHub.`,
      confirmLabel: 'Excluir projeto',
      tone: 'danger',
    });
    if (!confirmed) {
      return false;
    }

    try {
      await firstValueFrom(this.projects.delete(project.id));
      this.toast.success(`Projeto "${project.name}" excluído.`);
      return true;
    } catch (failure) {
      this.toast.error(asApiError(failure).message);
      return false;
    }
  }

  /**
   * Arquiva (com confirmação: o projeto deixa de receber tarefas) ou reativa. A API não tem
   * endpoint de status: é o PUT completo, repetindo nome e descrição atuais.
   * Devolve o projeto atualizado, ou `null` se nada mudou.
   *
   * @param saving ligado só durante a chamada à API, não enquanto a confirmação está aberta
   */
  async toggleArchived(
    project: Project,
    saving?: WritableSignal<boolean>,
  ): Promise<Project | null> {
    const archiving = project.status === 'ACTIVE';

    if (archiving) {
      const confirmed = await this.confirm.ask({
        heading: 'Arquivar projeto?',
        message: `"${project.name}" continua visível, mas não recebe novas tarefas até ser reativado.`,
        confirmLabel: 'Arquivar',
      });
      if (!confirmed) {
        return null;
      }
    }

    saving?.set(true);
    try {
      const updated = await firstValueFrom(
        this.projects.update(project.id, {
          name: project.name,
          description: project.description,
          status: archiving ? 'ARCHIVED' : 'ACTIVE',
        }),
      );
      this.toast.success(archiving ? 'Projeto arquivado.' : 'Projeto reativado.');
      return updated;
    } catch (failure) {
      this.toast.error(asApiError(failure).message);
      return null;
    } finally {
      saving?.set(false);
    }
  }
}
