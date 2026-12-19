import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { API_ENDPOINTS } from '../../core/config/api-endpoints';
import { apiErrorInterceptor } from '../../core/interceptors/api-error.interceptor';
import { PageResponse, Project, Task } from '../../core/models';
import { ToastService } from '../../shared/components/toast/toast.service';
import { toDateInputValue } from '../../shared/utils/dates';
import { TASKS_ROUTES } from './tasks.routes';

registerLocaleData(localePt);

function project(id: string, status: Project['status'] = 'ACTIVE'): Project {
  return {
    id,
    name: `Projeto ${id}`,
    description: null,
    ownerId: 'u1',
    status,
    createdAt: '2026-12-19T10:00:00Z',
    updatedAt: '2026-12-19T10:00:00Z',
  };
}

const TASK: Task = {
  id: 't1',
  projectId: 'p1',
  title: 'Revisar textos',
  description: null,
  priority: 'MEDIUM',
  status: 'TODO',
  dueDate: '2020-01-10T02:59:59.999Z', // já vencido
  urgencyScore: 40,
  createdAt: '2026-12-19T10:00:00Z',
  updatedAt: '2026-12-19T10:00:00Z',
};

function page<T>(items: T[]): PageResponse<T> {
  return { items, page: 1, size: 100, totalItems: items.length, totalPages: 1, hasNext: false };
}

describe('Tarefas', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  let router: Router;

  const text = () => harness.routeNativeElement?.textContent ?? '';
  const element = <E extends Element>(selector: string) =>
    harness.routeNativeElement!.querySelector<E>(selector)!;
  /** Espera o pedido sair: resolvers, efeitos e ações disparam alguns ciclos depois. */
  const request = (
    match: Parameters<HttpTestingController['expectOne']>[0],
  ): Promise<TestRequest> => vi.waitFor(() => http.expectOne(match));
  const byPath =
    (url: string, method = 'GET') =>
    (req: { url: string; method: string }) =>
      req.url === url && req.method === method;

  async function settle(): Promise<void> {
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  /** Abre a lista do projeto p1 com uma tarefa carregada. */
  async function openList(tasks: Task[] = [TASK]): Promise<void> {
    void harness.navigateByUrl('/tasks?project=p1');
    (await request(byPath(API_ENDPOINTS.projects.collection))).flush(
      page([project('p1'), project('p2', 'ARCHIVED')]),
    );
    (await request(byPath(API_ENDPOINTS.tasks.collection('p1')))).flush(page(tasks));
    await settle();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'tasks', children: TASKS_ROUTES }], withComponentInputBinding()),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'pt-BR' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  describe('lista', () => {
    it('sem projeto na URL, escolhe o primeiro projeto ativo', async () => {
      void harness.navigateByUrl('/tasks');
      (await request(byPath(API_ENDPOINTS.projects.collection))).flush(
        page([project('p2', 'ARCHIVED'), project('p1')]),
      );

      const list = await request(byPath(API_ENDPOINTS.tasks.collection('p1')));
      expect(router.url).toBe('/tasks?project=p1');
      expect(list.request.params.toString()).toBe('page=1&size=10&sort=createdAt,desc');
      list.flush(page([]));
    });

    it('leva os filtros da URL para a API', async () => {
      void harness.navigateByUrl(
        '/tasks?project=p1&status=DONE&priority=HIGH&search=rev&sort=dueDate,asc',
      );
      (await request(byPath(API_ENDPOINTS.projects.collection))).flush(page([project('p1')]));

      const list = await request(byPath(API_ENDPOINTS.tasks.collection('p1')));
      expect(list.request.params.toString()).toBe(
        'page=1&size=10&search=rev&status=DONE&priority=HIGH&sort=dueDate,asc',
      );
      list.flush(page([]));
    });

    it('marca a tarefa atrasada e só oferece as transições de status permitidas', async () => {
      await openList();

      expect(text()).toContain('Atrasada');
      const options = [...element<HTMLSelectElement>('#status-t1').options].map((o) => o.value);
      expect(options).toEqual(['TODO', 'IN_PROGRESS', 'CANCELLED']);
    });

    it('muda o status pela linha e troca a tarefa pela resposta da API', async () => {
      await openList();
      const select = element<HTMLSelectElement>('#status-t1');
      select.value = 'IN_PROGRESS';
      select.dispatchEvent(new Event('change'));

      const patch = await request(byPath(API_ENDPOINTS.tasks.status('p1', 't1'), 'PATCH'));
      expect(patch.request.body).toEqual({ status: 'IN_PROGRESS' });
      patch.flush({ ...TASK, status: 'IN_PROGRESS' });
      await settle();

      const options = [...element<HTMLSelectElement>('#status-t1').options].map((o) => o.value);
      expect(options).toEqual(['IN_PROGRESS', 'TODO', 'DONE', 'CANCELLED']);
    });

    it('com filtro de status ativo, mudar o status recarrega a lista: a tarefa pode sair do filtro', async () => {
      void harness.navigateByUrl('/tasks?project=p1&status=TODO');
      (await request(byPath(API_ENDPOINTS.projects.collection))).flush(page([project('p1')]));
      (await request(byPath(API_ENDPOINTS.tasks.collection('p1')))).flush(page([TASK]));
      await settle();

      const select = element<HTMLSelectElement>('#status-t1');
      select.value = 'IN_PROGRESS';
      select.dispatchEvent(new Event('change'));
      (await request(byPath(API_ENDPOINTS.tasks.status('p1', 't1'), 'PATCH'))).flush({
        ...TASK,
        status: 'IN_PROGRESS',
      });

      const reload = await request(byPath(API_ENDPOINTS.tasks.collection('p1')));
      expect(reload.request.params.get('status')).toBe('TODO');
      reload.flush(page([]));
      await settle();
      expect(text()).toContain('Nenhuma tarefa encontrada');
    });

    it('se a API recusar a mudança, avisa e devolve o seletor ao valor anterior', async () => {
      const error = vi.spyOn(TestBed.inject(ToastService), 'error');
      await openList();
      const select = element<HTMLSelectElement>('#priority-t1');
      select.value = 'HIGH';
      select.dispatchEvent(new Event('change'));

      (await request(byPath(API_ENDPOINTS.tasks.priority('p1', 't1'), 'PATCH'))).flush(
        { title: 'Conflict', status: 409, detail: 'A tarefa está encerrada.' },
        { status: 409, statusText: 'Conflict' },
      );
      await settle();

      expect(error).toHaveBeenCalledWith('A tarefa está encerrada.');
      expect(element<HTMLSelectElement>('#priority-t1').value).toBe('MEDIUM');
    });

    it('tarefa encerrada: prioridade travada e sem botão de editar', async () => {
      await openList([{ ...TASK, status: 'DONE' }]);

      expect(element<HTMLSelectElement>('#priority-t1').disabled).toBe(true);
      expect(
        harness.routeNativeElement!.querySelector('[aria-label="Editar Revisar textos"]'),
      ).toBeNull();
    });
  });

  describe('formulário', () => {
    it('cria no projeto escolhido, com o prazo no fim do dia e a prioridade', async () => {
      void harness.navigateByUrl('/tasks/new?project=p1');
      (await request(byPath(API_ENDPOINTS.projects.collection))).flush(
        page([project('p1'), project('p2', 'ARCHIVED')]),
      );
      await settle();

      // Projeto arquivado não aparece no seletor.
      const projectOptions = [...element<HTMLSelectElement>('#task-project').options].map(
        (o) => o.value,
      );
      expect(projectOptions).toEqual(['', 'p1']);

      const title = element<HTMLInputElement>('#task-title');
      title.value = ' Escrever testes ';
      title.dispatchEvent(new Event('input'));
      const due = element<HTMLInputElement>('#task-due-date');
      due.value = '2999-03-15';
      due.dispatchEvent(new Event('input'));
      element('form').dispatchEvent(new Event('submit'));

      const create = await request(byPath(API_ENDPOINTS.tasks.collection('p1'), 'POST'));
      expect(create.request.body).toMatchObject({
        title: 'Escrever testes',
        description: null,
        priority: 'MEDIUM',
      });
      expect(toDateInputValue(create.request.body.dueDate)).toBe('2999-03-15');

      const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      create.flush({ ...TASK, id: 't2' });
      expect(navigate).toHaveBeenCalledWith(['/tasks'], { queryParams: { project: 'p1' } });
    });

    it('na edição, mantém o prazo vencido intacto quando ele não muda', async () => {
      void harness.navigateByUrl('/tasks/p1/t1/edit');
      (await request(byPath(API_ENDPOINTS.tasks.item('p1', 't1')))).flush(TASK);
      (await request(byPath(API_ENDPOINTS.projects.collection))).flush(page([project('p1')]));
      await settle();

      const title = element<HTMLInputElement>('#task-title');
      title.value = 'Revisar textos da home';
      title.dispatchEvent(new Event('input'));
      element('form').dispatchEvent(new Event('submit'));

      const update = await request(byPath(API_ENDPOINTS.tasks.item('p1', 't1'), 'PUT'));
      // O mesmo instante de antes: um "fim do dia" recalculado seria um prazo novo, e vencido.
      expect(update.request.body).toEqual({
        title: 'Revisar textos da home',
        description: null,
        dueDate: TASK.dueDate,
      });
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
      update.flush(TASK);
    });

    it('tarefa encerrada abre bloqueada, sem botão de salvar', async () => {
      void harness.navigateByUrl('/tasks/p1/t1/edit');
      (await request(byPath(API_ENDPOINTS.tasks.item('p1', 't1')))).flush({
        ...TASK,
        status: 'DONE',
      });
      (await request(byPath(API_ENDPOINTS.projects.collection))).flush(page([project('p1')]));
      await settle();

      expect(text()).toContain('está encerrada e não pode mais ser editada');
      expect(element<HTMLInputElement>('#task-title').disabled).toBe(true);
      expect(harness.routeNativeElement!.querySelector('button[type="submit"]')).toBeNull();
    });
  });
});
