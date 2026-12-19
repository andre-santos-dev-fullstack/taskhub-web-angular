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
import { PageResponse, Project } from '../../core/models';
import { ConfirmService } from '../../shared/components/confirm-dialog/confirm.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { PROJECTS_ROUTES } from './projects.routes';

registerLocaleData(localePt);

const PROJECT: Project = {
  id: 'p1',
  name: 'Site institucional',
  description: 'Novo site',
  ownerId: 'u1',
  status: 'ACTIVE',
  createdAt: '2026-12-19T10:00:00Z',
  updatedAt: '2026-12-19T10:00:00Z',
};

function page(items: Project[], pageNumber = 1, totalItems = items.length): PageResponse<Project> {
  return {
    items,
    page: pageNumber,
    size: 10,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / 10)),
    hasNext: pageNumber * 10 < totalItems,
  };
}

describe('Projetos', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  let router: Router;

  const text = () => harness.routeNativeElement?.textContent ?? '';
  /**
   * Espera o pedido aparecer: resolvers e ações (depois da confirmação) disparam a chamada
   * alguns ciclos depois da navegação ou do clique.
   */
  const request = (
    match: Parameters<HttpTestingController['expectOne']>[0],
  ): Promise<TestRequest> => vi.waitFor(() => http.expectOne(match));
  const listRequest = () =>
    request((req) => req.url === API_ENDPOINTS.projects.collection && req.method === 'GET');

  async function open(url: string): Promise<void> {
    await harness.navigateByUrl(url);
    harness.detectChanges();
  }

  async function settle(): Promise<void> {
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'projects', children: PROJECTS_ROUTES }],
          withComponentInputBinding(),
        ),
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
    it('leva página, busca, status e ordenação da URL para a API', async () => {
      await open('/projects?page=2&search=site&status=ARCHIVED&sort=name,asc');

      expect((await listRequest()).request.params.toString()).toBe(
        'page=2&size=10&search=site&status=ARCHIVED&sort=name,asc',
      );
    });

    it('ignora parâmetros inválidos na URL e usa o padrão', async () => {
      await open('/projects?page=abc&status=QUALQUER&sort=senha,asc');

      expect((await listRequest()).request.params.toString()).toBe(
        'page=1&size=10&sort=createdAt,desc',
      );
    });

    it('diferencia "nenhum projeto ainda" de "nenhum resultado para o filtro"', async () => {
      await open('/projects');
      (await listRequest()).flush(page([]));
      await settle();
      expect(text()).toContain('Nenhum projeto ainda');

      await open('/projects?search=xyz');
      (await listRequest()).flush(page([]));
      await settle();
      expect(text()).toContain('Nenhum projeto encontrado');
    });

    it('exclui depois de confirmar e recarrega a lista', async () => {
      vi.spyOn(TestBed.inject(ConfirmService), 'ask').mockResolvedValue(true);
      await open('/projects');
      (await listRequest()).flush(page([PROJECT]));
      await settle();

      harness
        .routeNativeElement!.querySelector<HTMLButtonElement>(
          '[aria-label="Excluir Site institucional"]',
        )!
        .click();
      await settle();
      (await request({ method: 'DELETE', url: API_ENDPOINTS.projects.item('p1') })).flush(null);

      (await listRequest()).flush(page([]));
      await settle();
      expect(text()).toContain('Nenhum projeto ainda');
    });
  });

  describe('detalhe', () => {
    it('busca o projeto uma vez só para os dados e para o título', async () => {
      const navigation = open('/projects/p1');
      (await request(API_ENDPOINTS.projects.item('p1'))).flush(PROJECT);
      await navigation;

      expect(text()).toContain('Site institucional');
      expect(text()).toContain('Novo site');
    });

    it('projeto inexistente avisa e volta para a lista', async () => {
      const error = vi.spyOn(TestBed.inject(ToastService), 'error');
      const navigation = open('/projects/nao-existe');
      (await request(API_ENDPOINTS.projects.item('nao-existe'))).flush(
        { title: 'Not Found', status: 404, detail: 'Projeto não encontrado.' },
        { status: 404, statusText: 'Not Found' },
      );
      await navigation;

      expect(router.url).toBe('/projects');
      expect(error).toHaveBeenCalledWith('Este projeto não existe ou foi excluído.');
      (await listRequest()).flush(page([]));
    });
  });

  describe('formulário', () => {
    it('cria com os textos aparados e abre o projeto criado', async () => {
      await open('/projects/new');
      const form = harness.routeNativeElement!;
      const name = form.querySelector<HTMLInputElement>('#project-name')!;
      name.value = '  App de reservas  ';
      name.dispatchEvent(new Event('input'));
      form.querySelector('form')!.dispatchEvent(new Event('submit'));

      const create = http.expectOne({ method: 'POST', url: API_ENDPOINTS.projects.collection });
      expect(create.request.body).toEqual({ name: 'App de reservas', description: null });

      const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      create.flush({ ...PROJECT, id: 'p2', name: 'App de reservas' });
      expect(navigate).toHaveBeenCalledWith(['/projects', 'p2']);
    });

    it('não envia sem nome e mostra a mensagem no campo', async () => {
      await open('/projects/new');
      harness.routeNativeElement!.querySelector('form')!.dispatchEvent(new Event('submit'));
      await settle();

      expect(text()).toContain('Campo obrigatório.');
      http.expectNone({ method: 'POST', url: API_ENDPOINTS.projects.collection });
    });

    it('na edição, envia o PUT completo e mostra os erros de validação da API no campo', async () => {
      const navigation = open('/projects/p1/edit');
      (await request(API_ENDPOINTS.projects.item('p1'))).flush(PROJECT);
      await navigation;
      await settle();

      harness.routeNativeElement!.querySelector('form')!.dispatchEvent(new Event('submit'));
      const update = http.expectOne({ method: 'PUT', url: API_ENDPOINTS.projects.item('p1') });
      expect(update.request.body).toEqual({
        name: 'Site institucional',
        description: 'Novo site',
        status: 'ACTIVE',
      });

      update.flush(
        {
          title: 'Bad Request',
          status: 400,
          detail: 'Inválido',
          errors: { name: ['já existe um projeto com este nome'] },
        },
        { status: 400, statusText: 'Bad Request' },
      );
      await settle();
      expect(text()).toContain('já existe um projeto com este nome');
    });
  });
});
