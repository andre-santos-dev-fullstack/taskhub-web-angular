import { ProjectStatus, TaskPriority, TaskStatus } from '../core/models';

/** Tom visual de um badge; cada um corresponde a uma classe `.badge-soft-*` (styles/_patterns.scss). */
export type BadgeTone =
  'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface Presentation {
  label: string;
  tone: BadgeTone;
}

export const PROJECT_STATUS: Readonly<Record<ProjectStatus, Presentation>> = {
  ACTIVE: { label: 'Ativo', tone: 'success' },
  ARCHIVED: { label: 'Arquivado', tone: 'neutral' },
};

export const TASK_STATUS: Readonly<Record<TaskStatus, Presentation>> = {
  TODO: { label: 'A fazer', tone: 'secondary' },
  IN_PROGRESS: { label: 'Em andamento', tone: 'info' },
  DONE: { label: 'Concluída', tone: 'success' },
  CANCELLED: { label: 'Cancelada', tone: 'neutral' },
};

export const TASK_PRIORITY: Readonly<Record<TaskPriority, Presentation>> = {
  LOW: { label: 'Baixa', tone: 'neutral' },
  MEDIUM: { label: 'Média', tone: 'warning' },
  HIGH: { label: 'Alta', tone: 'danger' },
};
