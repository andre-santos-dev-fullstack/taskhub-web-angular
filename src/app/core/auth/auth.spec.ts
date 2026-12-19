import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { ToastService } from '../../shared/components/toast/toast.service';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { ApiError } from '../http/api-error';
import { apiErrorInterceptor } from '../interceptors/api-error.interceptor';
import { authTokenInterceptor } from '../interceptors/auth-token.interceptor';
import { AuthResponse, User } from '../models';
import { AuthStateService } from './auth-state.service';
import { AuthService, safeReturnUrl } from './auth.service';
import { TEST_USER } from '../../../testing/auth';

const USER = TEST_USER;

const inOneHour = () => new Date(Date.now() + 60 * 60 * 1000).toISOString();

function authResponse(expiresAt = inOneHour()): AuthResponse {
  return { accessToken: 'jwt-token', tokenType: 'Bearer', expiresAt, user: USER };
}

describe('Autenticação', () => {
  let http: HttpTestingController;
  let auth: AuthService;
  let state: AuthStateService;
  let router: Router;
  let toast: ToastService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([authTokenInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    state = TestBed.inject(AuthStateService);
    router = TestBed.inject(Router);
    toast = TestBed.inject(ToastService);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  function login(expiresAt?: string): void {
    auth.login({ email: USER.email, password: 'Segredo123' }).subscribe();
    http.expectOne(API_ENDPOINTS.auth.login).flush(authResponse(expiresAt));
  }

  describe('login', () => {
    it('guarda a sessão no estado e no sessionStorage', () => {
      login();

      expect(state.isAuthenticated()).toBe(true);
      expect(state.user()).toEqual(USER);
      expect(JSON.parse(sessionStorage.getItem('taskhub.session')!).accessToken).toBe('jwt-token');
    });

    it('envia o token só nas chamadas da TaskHub API', () => {
      login();
      const client = TestBed.inject(HttpClient);

      client.get(API_ENDPOINTS.projects.collection).subscribe();
      client.get('https://outro-site.com/dados').subscribe();

      expect(
        http.expectOne(API_ENDPOINTS.projects.collection).request.headers.get('Authorization'),
      ).toBe('Bearer jwt-token');
      expect(
        http.expectOne('https://outro-site.com/dados').request.headers.has('Authorization'),
      ).toBe(false);
    });

    it('credencial inválida chega como ApiError, sem encerrar sessão nem navegar', () => {
      const navigate = vi.spyOn(router, 'navigate');
      let received: unknown;

      auth
        .login({ email: USER.email, password: 'errada' })
        .subscribe({ error: (e) => (received = e) });
      http.expectOne(API_ENDPOINTS.auth.login).flush(
        {
          title: 'Unauthorized',
          status: 401,
          detail: 'E-mail ou senha inválidos.',
          code: 'auth.invalid_credentials',
        },
        { status: 401, statusText: 'Unauthorized' },
      );

      expect(received).toBeInstanceOf(ApiError);
      expect((received as ApiError).message).toBe('E-mail ou senha inválidos.');
      expect(navigate).not.toHaveBeenCalled();
    });
  });

  describe('sessão encerrada pela API', () => {
    it('401 numa chamada autenticada encerra a sessão e volta ao login com returnUrl', async () => {
      await RouterTestingHarness.create();
      login();
      await router.navigateByUrl('/projects');
      const info = vi.spyOn(toast, 'info');

      // A própria tela de projetos já pediu a lista: é essa chamada que a API recusa.
      const list = await vi.waitFor(() =>
        http.expectOne((request) => request.url === API_ENDPOINTS.projects.collection),
      );
      list.flush(null, { status: 401, statusText: 'Unauthorized' });

      expect(state.isAuthenticated()).toBe(false);
      expect(sessionStorage.getItem('taskhub.session')).toBeNull();
      // A navegação carrega o layout de autenticação sob demanda: leva alguns ciclos.
      await vi.waitFor(() => expect(router.url).toBe('/auth/login?returnUrl=%2Fprojects'));
      expect(info).toHaveBeenCalledWith(expect.stringContaining('sessão expirou'));
    });

    it('encerra sozinha quando o token expira', () => {
      vi.useFakeTimers();
      login(new Date(Date.now() + 5000).toISOString());

      vi.advanceTimersByTime(5000);

      expect(state.isAuthenticated()).toBe(false);
    });
  });

  describe('cadastro', () => {
    const request = { name: USER.name, email: USER.email, password: 'Segredo123' };

    it('cadastra e já entra com as mesmas credenciais', () => {
      let user: User | undefined;
      auth.register(request).subscribe((value) => (user = value));

      http
        .expectOne(API_ENDPOINTS.auth.register)
        .flush(USER, { status: 201, statusText: 'Created' });
      const loginRequest = http.expectOne(API_ENDPOINTS.auth.login);
      expect(loginRequest.request.body).toEqual({ email: USER.email, password: 'Segredo123' });
      loginRequest.flush(authResponse());

      expect(user).toEqual(USER);
      expect(state.isAuthenticated()).toBe(true);
    });

    it('se só o login falhar, leva ao login em vez de mostrar erro no cadastro', () => {
      const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      const outcome: string[] = [];
      auth.register(request).subscribe({
        next: () => outcome.push('next'),
        error: () => outcome.push('error'),
        complete: () => outcome.push('complete'),
      });

      http
        .expectOne(API_ENDPOINTS.auth.register)
        .flush(USER, { status: 201, statusText: 'Created' });
      http.expectOne(API_ENDPOINTS.auth.login).flush(null, { status: 500, statusText: 'Error' });

      expect(outcome).toEqual(['complete']);
      expect(navigate).toHaveBeenCalledWith(['/auth/login']);
    });
  });

  describe('restauração', () => {
    it('retoma a sessão gravada e relê o usuário em /me', () => {
      sessionStorage.setItem(
        'taskhub.session',
        JSON.stringify({ accessToken: 'jwt-token', expiresAt: inOneHour(), user: USER }),
      );

      auth.restoreSession();
      const me = http.expectOne(API_ENDPOINTS.auth.me);
      me.flush({ ...USER, name: 'Ana S. Souza' });

      expect(me.request.headers.get('Authorization')).toBe('Bearer jwt-token');
      expect(state.user()?.name).toBe('Ana S. Souza');
    });

    it('descarta sessão vencida ou corrompida sem chamar a API', () => {
      sessionStorage.setItem(
        'taskhub.session',
        JSON.stringify({ accessToken: 'x', expiresAt: '2020-01-01T00:00:00Z', user: USER }),
      );
      auth.restoreSession();
      expect(state.isAuthenticated()).toBe(false);
      expect(sessionStorage.getItem('taskhub.session')).toBeNull();

      sessionStorage.setItem('taskhub.session', '{ não é json');
      auth.restoreSession();
      expect(state.isAuthenticated()).toBe(false);
    });
  });

  describe('guards', () => {
    it('sem sessão, a área autenticada leva ao login guardando o destino com os filtros', async () => {
      await RouterTestingHarness.create('/tasks?project=p1&status=TODO');

      expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe(
        '/tasks?project=p1&status=TODO',
      );
    });

    it('com sessão, login e cadastro levam ao dashboard', async () => {
      login();
      await RouterTestingHarness.create('/auth/register');

      expect(router.url).toBe('/dashboard');
      // O dashboard começa a carregar os projetos; aqui só interessa o redirecionamento.
      http.match((request) => request.url === API_ENDPOINTS.projects.collection);
    });
  });
});

describe('safeReturnUrl', () => {
  it('aceita só caminhos internos', () => {
    expect(safeReturnUrl('/projects?page=2')).toBe('/projects?page=2');
    expect(safeReturnUrl('//site-malicioso.com')).toBe('/dashboard');
    expect(safeReturnUrl('/\\site-malicioso.com')).toBe('/dashboard');
    expect(safeReturnUrl('https://site-malicioso.com')).toBe('/dashboard');
    expect(safeReturnUrl(undefined)).toBe('/dashboard');
  });
});
