import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './shared/components/confirm-dialog/confirm-dialog';
import { ToastContainer } from './shared/components/toast/toast-container';

/**
 * Raiz da aplicação: o roteador (que escolhe o layout de cada área), as notificações e o diálogo
 * de confirmação. Ficam aqui porque precisam sobreviver à troca de layout: um "sessão encerrada"
 * disparado numa tela autenticada continua visível no login.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainer, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <router-outlet />
    <app-toast-container />
    <!-- Só é preciso depois de uma ação do usuário: sai do pacote inicial e carrega ocioso. -->
    @defer (on idle) {
      <app-confirm-dialog />
    }
  `,
})
export class App {}
