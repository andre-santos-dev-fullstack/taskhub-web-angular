import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProjectStatus, TaskPriority, TaskStatus } from '../../../core/models';
import { PROJECT_STATUS, TASK_PRIORITY, TASK_STATUS } from '../../labels';

export type BadgeValue = ProjectStatus | TaskStatus | TaskPriority;

// Os valores dos três enums não se repetem, então um único mapa atende aos três.
const PRESENTATION = { ...PROJECT_STATUS, ...TASK_STATUS, ...TASK_PRIORITY };

/**
 * Status de projeto, status de tarefa ou prioridade, como badge com rótulo e cor.
 * `context` é lido só pelo leitor de tela, quando o badge aparece sem cabeçalho de coluna que o
 * explique (ex.: `context="Prioridade"` → "Prioridade: Alta").
 */
@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="badge rounded-pill" [class]="'badge-soft-' + presentation().tone">
      @if (context(); as text) {
        <span class="visually-hidden">{{ text }}: </span>
      }
      {{ presentation().label }}
    </span>
  `,
})
export class StatusBadge {
  readonly value = input.required<BadgeValue>();
  readonly context = input<string>();

  protected readonly presentation = computed(() => PRESENTATION[this.value()]);
}
