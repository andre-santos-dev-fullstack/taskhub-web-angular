import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmService } from '../../shared/components/confirm-dialog/confirm.service';
import { AuthStateService } from '../auth/auth-state.service';

/** Telas com formulário que podem ter alterações ainda não salvas. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/**
 * Pede confirmação antes de sair de um formulário com alterações não salvas (link, "voltar",
 * menu). Fechar a aba ou recarregar não passa pelo roteador e não é coberto aqui.
 *
 * Sem sessão (expirou, ou o usuário saiu), deixa sair direto: o formulário não poderia mais ser
 * salvo, e prender a pessoa nele só atrasaria a volta ao login.
 */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !inject(AuthStateService).isAuthenticated() ||
  !component.hasUnsavedChanges() ||
  inject(ConfirmService).ask({
    heading: 'Descartar alterações?',
    message: 'As alterações feitas neste formulário ainda não foram salvas.',
    confirmLabel: 'Descartar',
    cancelLabel: 'Continuar editando',
    tone: 'danger',
  });
