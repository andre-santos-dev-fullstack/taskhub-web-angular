import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_ENDPOINTS } from '../../core/config/api-endpoints';
import { PageResponse, Project, Task } from '../../core/models';
import { DashboardSummary } from './dashboard-summary';
import { DashboardDataService } from './dashboard-data.service';

function page<T>(items: T[], pageNumber: number, hasNext: boolean): PageResponse<T> {
  return { items, page: pageNumber, size: 100, totalItems: items.length, totalPages: 1, hasNext };
}

function project(id: string): Project {
  return {
    id,
    name: `Projeto ${id}`,
    description: null,
    ownerId: 'u1',
    status: 'ACTIVE',
    createdAt: '2026-12-19T10:00:00Z',
    updatedAt: '2026-12-19T10:00:00Z',
  };
}

function task(id: string, projectId: string): Task {
  return {
    id,
    projectId,
    title: `Tarefa ${id}`,
    description: null,
    priority: 'LOW',
    status: 'TODO',
    dueDate: null,
    urgencyScore: 10,
    createdAt: '2026-12-19T10:00:00Z',
    updatedAt: '2026-12-19T10:00:00Z',
  };
}

describe('DashboardDataService', () => {
  let http: HttpTestingController;
  let service: DashboardDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DashboardDataService);
  });

  afterEach(() => http.verify());

  /** Casa pelo caminho, ignorando os parâmetros de paginação. */
  const path = (url: string) => (request: { url: string }) => request.url === url;
  const projectsUrl = path(API_ENDPOINTS.projects.collection);

  it('percorre todas as páginas de projetos e de tarefas e soma tudo', () => {
    let summary: DashboardSummary | undefined;
    service.load().subscribe((value) => (summary = value));

    const firstPage = http.expectOne(projectsUrl);
    expect(firstPage.request.params.toString()).toBe('page=1&size=100&sort=createdAt,desc');
    firstPage.flush(page([project('a')], 1, true));
    http.expectOne(projectsUrl).flush(page([project('b')], 2, false));

    http
      .expectOne(path(API_ENDPOINTS.tasks.collection('a')))
      .flush(page([task('1', 'a'), task('2', 'a')], 1, false));
    http
      .expectOne(path(API_ENDPOINTS.tasks.collection('b')))
      .flush(page([task('3', 'b')], 1, false));

    expect(summary?.totalProjects).toBe(2);
    expect(summary?.totalTasks).toBe(3);
    expect(summary?.recentTasks.find((recent) => recent.id === '3')?.projectName).toBe('Projeto b');
  });

  it('sem projetos, não chama a API de tarefas', () => {
    let summary: DashboardSummary | undefined;
    service.load().subscribe((value) => (summary = value));

    http.expectOne(projectsUrl).flush(page([], 1, false));

    expect(summary?.totalProjects).toBe(0);
    expect(summary?.totalTasks).toBe(0);
  });
});
