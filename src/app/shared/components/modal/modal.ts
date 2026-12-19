import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ICONS } from '../../icons';

let nextId = 0;

/**
 * Modal sobre o `<dialog>` nativo: `showModal()` já prende o foco dentro dele, fecha com Esc,
 * escurece o fundo e devolve o foco a quem o abriu.
 *
 * ```html
 * <app-modal heading="Título" [open]="aberto()" (closed)="aberto.set(false)">
 *   Conteúdo
 *   <ng-container modal-footer><button ...>OK</button></ng-container>
 * </app-modal>
 * ```
 */
@Component({
  selector: 'app-modal',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- O clique no fundo é atalho de mouse; pelo teclado o <dialog> já fecha com Esc. -->
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
    <dialog
      #dialog
      class="modal-dialog-native"
      [attr.aria-labelledby]="titleId"
      (close)="closed.emit()"
      (click)="closeOnBackdrop($event)"
    >
      <div class="modal-content">
        <header class="modal-header">
          <h2 class="modal-title h5" [id]="titleId">{{ heading() }}</h2>
          <button type="button" class="close" aria-label="Fechar" (click)="dialog.close()">
            <svg [lucideIcon]="icons.close" [size]="20"></svg>
          </button>
        </header>
        <div class="modal-body">
          <ng-content />
        </div>
        <footer class="modal-footer">
          <ng-content select="[modal-footer]" />
        </footer>
      </div>
    </dialog>
  `,
  styles: `
    .modal-dialog-native {
      width: min(100% - 2 * var(--th-space-4), 32rem);
      max-height: calc(100% - 2 * var(--th-space-4));
      padding: 0;
      border: 1px solid var(--th-color-border);
      border-radius: var(--th-radius-lg);
      background-color: var(--th-color-surface);
      box-shadow: var(--th-shadow-lg);
      color: var(--th-color-text);

      &::backdrop {
        background-color: var(--th-color-overlay);
      }
    }

    .modal-content {
      border: 0;
    }

    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--th-space-3);
      padding: var(--th-space-4) var(--th-space-5);
      border-bottom: 1px solid var(--th-color-border);
    }

    .modal-title {
      margin: 0;
    }

    .close {
      display: inline-flex;
      padding: var(--th-space-1);
      border: 0;
      border-radius: var(--th-radius-sm);
      background: transparent;
      color: var(--th-color-text-muted);

      &:hover {
        color: var(--th-color-text);
      }
    }

    .modal-body {
      padding: var(--th-space-5);
    }

    .modal-footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--th-space-2);
      padding: var(--th-space-4) var(--th-space-5);
      border-top: 1px solid var(--th-color-border);
    }
  `,
})
export class Modal {
  readonly heading = input.required<string>();
  readonly open = input(false);
  /** Fechou por qualquer caminho: botão X, Esc, clique fora ou `open` voltando a `false`. */
  readonly closed = output<void>();

  protected readonly icons = ICONS;
  protected readonly titleId = `modal-title-${nextId++}`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.open() && !dialog.open) {
        dialog.showModal();
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
  }

  /** Clique no fundo escurecido: o alvo é o próprio `<dialog>`, fora do conteúdo. */
  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.dialog().nativeElement.close();
    }
  }
}
