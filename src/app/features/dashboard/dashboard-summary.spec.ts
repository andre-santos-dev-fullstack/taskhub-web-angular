import { isOverdue, Project, TaskStatus } from '../../core/models';
import { summarize, TaskWithProject } from './dashboard-summary';

const NOW = Date.parse('2026-12-19T12:00:00Z');
const PAST = '2026-12-18T12:00:00Z';
const FUTURE = '2026-12-20T12:00:00Z';

let sequence = 0;

function project(status: Project['status'], createdAt: string): Project {
  sequence++;
  return {
    id: `p${sequence}`,
    name: `Projeto ${sequence}`,
    description: null,
    ownerId: 'u1',
    status,
    createdAt,
    updatedAt: createdAt,
  };
}

function task(status: TaskStatus, dueDate: string | null, createdAt = PAST): TaskWithProject {
  sequence++;
  return {
    id: `t${sequence}`,
    projectId: 'p1',
    projectName: 'Projeto 1',
    title: `Tarefa ${sequence}`,
    description: null,
    priority: 'MEDIUM',
    status,
    dueDate,
    urgencyScore: 0,
    createdAt,
    updatedAt: createdAt,
  };
}

describe('isOverdue', () => {
  it('só considera atrasada a tarefa aberta com prazo vencido', () => {
    expect(isOverdue({ status: 'TODO', dueDate: PAST }, NOW)).toBe(true);
    expect(isOverdue({ status: 'IN_PROGRESS', dueDate: PAST }, NOW)).toBe(true);
    expect(isOverdue({ status: 'TODO', dueDate: FUTURE }, NOW)).toBe(false);
    expect(isOverdue({ status: 'TODO', dueDate: null }, NOW)).toBe(false);
    expect(isOverdue({ status: 'DONE', dueDate: PAST }, NOW)).toBe(false);
    expect(isOverdue({ status: 'CANCELLED', dueDate: PAST }, NOW)).toBe(false);
  });
});

describe('summarize', () => {
  it('conta projetos por status e tarefas por situação', () => {
    const projects = [
      project('ACTIVE', '2026-12-10T00:00:00Z'),
      project('ACTIVE', '2026-12-11T00:00:00Z'),
      project('ARCHIVED', '2026-12-12T00:00:00Z'),
    ];
    const tasks = [
      task('TODO', PAST),
      task('IN_PROGRESS', FUTURE),
      task('TODO', null),
      task('DONE', PAST),
      task('CANCELLED', PAST),
    ];

    const summary = summarize(projects, tasks, NOW);

    expect(summary).toMatchObject({
      totalProjects: 3,
      activeProjects: 2,
      archivedProjects: 1,
      totalTasks: 5,
      pendingTasks: 3,
      doneTasks: 1,
      overdueTasks: 1,
    });
    // Concluídas sobre as não canceladas: 1 de 4.
    expect(summary.completionRate).toBe(0.25);
  });

  it('lista os 5 mais recentes, do mais novo para o mais antigo, marcando os atrasados', () => {
    const tasks = Array.from({ length: 7 }, (_, day) =>
      task('TODO', PAST, `2026-12-1${day}T00:00:00Z`),
    );

    const { recentTasks } = summarize([], tasks, NOW);

    expect(recentTasks.map((recent) => recent.createdAt)).toEqual([
      '2026-12-16T00:00:00Z',
      '2026-12-15T00:00:00Z',
      '2026-12-14T00:00:00Z',
      '2026-12-13T00:00:00Z',
      '2026-12-12T00:00:00Z',
    ]);
    expect(recentTasks.every((recent) => recent.overdue)).toBe(true);
  });

  it('sem tarefas, não inventa taxa de conclusão', () => {
    expect(summarize([], [], NOW).completionRate).toBeNull();
    expect(summarize([], [task('CANCELLED', null)], NOW).completionRate).toBeNull();
  });
});
