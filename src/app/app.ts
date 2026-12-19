import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastContainer } from './shared/components/toast/toast-container';

/**
 * Raiz da aplicação: o roteador (que escolhe o layout de cada área) e as notificações, que
 * precisam sobreviver à troca de layout — um "sessão encerrada" disparado numa tela autenticada
 * continua visível no login.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <router-outlet />
    <app-toast-container />
  `,
})
export class App {}
