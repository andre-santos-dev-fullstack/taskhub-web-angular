import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Modal } from '../modal/modal';
import { ConfirmService } from './confirm.service';

/**
 * Exibe o pedido pendente do {@link ConfirmService}. Montado uma vez, na raiz. Fechar pelo X,
 * pelo Esc ou clicando fora conta como "cancelar".
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let request = confirm.pending();
    <app-modal
      [heading]="request?.heading ?? ''"
      [open]="request !== null"
      (closed)="confirm.answer(false)"
    >
      <p class="mb-0">{{ request?.message }}</p>
      <ng-container modal-footer>
        <button type="button" class="btn btn-outline-secondary" (click)="confirm.answer(false)">
          {{ request?.cancelLabel }}
        </button>
        <button
          type="button"
          class="btn"
          [class.btn-danger]="request?.tone === 'danger'"
          [class.btn-primary]="request?.tone !== 'danger'"
          (click)="confirm.answer(true)"
        >
          {{ request?.confirmLabel }}
        </button>
      </ng-container>
    </app-modal>
  `,
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
}
