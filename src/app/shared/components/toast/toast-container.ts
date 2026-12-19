import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppIcon, ICONS } from '../../icons';
import { ToastKind, ToastService } from './toast.service';

const KIND_ICONS: Readonly<Record<ToastKind, AppIcon>> = {
  success: ICONS.success,
  error: ICONS.error,
  info: ICONS.info,
};

/**
 * Exibe as notificações do {@link ToastService}. Montado uma vez, na raiz.
 * Sucesso e informação são anunciados sem interromper o leitor de tela; erro, imediatamente.
 */
@Component({
  selector: 'app-toast-container',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast show"
          [class]="'is-' + toast.kind"
          [attr.role]="toast.kind === 'error' ? 'alert' : null"
        >
          <div class="toast-body">
            <svg class="kind-icon" [lucideIcon]="icons[toast.kind]" [size]="20"></svg>
            <span class="message">{{ toast.message }}</span>
            <button
              type="button"
              class="btn-close"
              aria-label="Fechar notificação"
              (click)="toastService.dismiss(toast.id)"
            ></button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .stack {
      position: fixed;
      right: var(--th-space-4);
      bottom: var(--th-space-4);
      left: var(--th-space-4);
      z-index: var(--th-z-toast);
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--th-space-2);
      pointer-events: none;
    }

    // Cartão no canto; no celular ocupa a largura toda (menos as margens do contêiner).
    .toast {
      width: min(100%, 24rem);
      border: 1px solid var(--th-color-border);
      border-left-width: 4px;
      background-color: var(--th-color-surface);
      pointer-events: auto;
    }

    .toast-body {
      display: flex;
      align-items: flex-start;
      gap: var(--th-space-3);
    }

    .kind-icon {
      flex-shrink: 0;
    }

    .message {
      flex: 1;
      padding-top: 1px;
    }

    .is-success {
      border-left-color: var(--th-color-success);

      .kind-icon {
        color: var(--th-color-success);
      }
    }

    .is-error {
      border-left-color: var(--th-color-danger);

      .kind-icon {
        color: var(--th-color-danger);
      }
    }

    .is-info {
      border-left-color: var(--th-color-info);

      .kind-icon {
        color: var(--th-color-info);
      }
    }
  `,
})
export class ToastContainer {
  protected readonly toastService = inject(ToastService);
  protected readonly icons = KIND_ICONS;
}
