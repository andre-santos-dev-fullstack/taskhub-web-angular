import { Project, Task, TaskStatus } from '../../core/models';

/** Tarefa acompanhada do nome do projeto, para exibir fora da tela do projeto. */
export interface TaskWithProject extends Task {
  projectName: string;
}

export interface DashboardSummary {
  totalProjects: number;
  activeProjects: number;
  archivedProjects: number;
  totalTasks: number;
  /** A fazer + em andamento. */
  pendingTasks: number;
  doneTasks: number;
  /** Pendentes com prazo já vencido. */
  overdueTasks: number;
  /** Concluídas sobre as que não foram canceladas; `null` sem tarefas para medir. */
  completionRate: number | null;
  recentProjects: Project[];
  recentTasks: RecentTask[];
}

/** Tarefa recente, já marcada como atrasada ou não no mesmo instante dos indicadores. */
export interface RecentTask extends TaskWithProject {
  overdue: boolean;
}

export const RECENT_LIMIT = 5;

const OPEN_STATUSES: readonly TaskStatus[] = ['TODO', 'IN_PROGRESS'];

/** Tarefa ainda no fluxo de trabalho cujo prazo já passou. */
export function isOverdue(task: Pick<Task, 'status' | 'dueDate'>, now: number): boolean {
  return (
    OPEN_STATUSES.includes(task.status) && task.dueDate !== null && Date.parse(task.dueDate) < now
  );
}

const byCreatedAtDesc = (a: { createdAt: string }, b: { createdAt: string }) =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt);

/**
 * Indicadores do dashboard, calculados a partir dos dados reais da API. A API não tem endpoint
 * de estatísticas, então nada aqui é estimado: tudo sai das listas completas de projetos e
 * tarefas visíveis ao usuário.
 */
export function summarize(
  projects: Project[],
  tasks: TaskWithProject[],
  now: number,
): DashboardSummary {
  const doneTasks = tasks.filter((task) => task.status === 'DONE').length;
  const cancelledTasks = tasks.filter((task) => task.status === 'CANCELLED').length;
  const measurable = tasks.length - cancelledTasks;

  return {
    totalProjects: projects.length,
    activeProjects: projects.filter((project) => project.status === 'ACTIVE').length,
    archivedProjects: projects.filter((project) => project.status === 'ARCHIVED').length,
    totalTasks: tasks.length,
    pendingTasks: tasks.filter((task) => OPEN_STATUSES.includes(task.status)).length,
    doneTasks,
    overdueTasks: tasks.filter((task) => isOverdue(task, now)).length,
    completionRate: measurable > 0 ? doneTasks / measurable : null,
    recentProjects: [...projects].sort(byCreatedAtDesc).slice(0, RECENT_LIMIT),
    recentTasks: [...tasks]
      .sort(byCreatedAtDesc)
      .slice(0, RECENT_LIMIT)
      .map((task) => ({ ...task, overdue: isOverdue(task, now) })),
  };
}
