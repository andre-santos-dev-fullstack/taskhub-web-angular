import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  heading: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger` para ações destrutivas: o botão de confirmar fica vermelho. */
  tone?: 'primary' | 'danger';
}

interface PendingConfirmation extends Required<ConfirmOptions> {
  resolve: (confirmed: boolean) => void;
}

/**
 * Confirmação antes de ações sensíveis, sem `confirm()` nativo:
 *
 * ```ts
 * if (await this.confirm.ask({ heading: 'Excluir projeto?', message: '...', tone: 'danger' })) { ... }
 * ```
 *
 * O `ConfirmDialog`, montado uma vez na raiz, exibe o pedido pendente.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly current = signal<PendingConfirmation | null>(null);
  readonly pending = this.current.asReadonly();

  ask(options: ConfirmOptions): Promise<boolean> {
    // Um pedido novo encerra o anterior como "não confirmado".
    this.current()?.resolve(false);

    return new Promise((resolve) => {
      this.current.set({
        confirmLabel: 'Confirmar',
        cancelLabel: 'Cancelar',
        tone: 'primary',
        ...options,
        resolve,
      });
    });
  }

  answer(confirmed: boolean): void {
    const pending = this.current();
    if (pending) {
      this.current.set(null);
      pending.resolve(confirmed);
    }
  }
}
