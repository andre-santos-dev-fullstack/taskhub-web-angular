import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { PageTitleStrategy } from './core/services/page-title.strategy';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: TitleStrategy, useClass: PageTitleStrategy },
      ],
    });
  });

  it('cria a aplicação', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('redireciona a raiz para o dashboard, dentro do layout principal', async () => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(page.querySelector('app-sidebar')).not.toBeNull();
    expect(page.querySelector('h1')?.textContent).toContain('Dashboard');
    expect(TestBed.inject(Title).getTitle()).toBe('Dashboard · TaskHub');
  });

  it('marca o item de menu da rota ativa e monta a trilha de navegação', async () => {
    const harness = await RouterTestingHarness.create('/projects');
    const page = harness.routeNativeElement!;

    const active = page.querySelector('app-sidebar .nav-item.is-active');
    expect(active?.textContent?.trim()).toBe('Projetos');
    expect(active?.getAttribute('aria-current')).toBe('page');
    expect(page.querySelector('app-breadcrumb [aria-current="page"]')?.textContent).toContain(
      'Projetos',
    );
  });

  it('usa o layout de autenticação, sem sidebar, nas rotas públicas', async () => {
    const harness = await RouterTestingHarness.create('/auth/login');
    const page = harness.routeNativeElement!;

    expect(page.querySelector('app-sidebar')).toBeNull();
    expect(page.querySelector('.brand-panel')).not.toBeNull();
  });

  it('mostra a página 404 para rota desconhecida', async () => {
    const harness = await RouterTestingHarness.create('/nao-existe');

    expect(harness.routeNativeElement?.textContent).toContain('Página não encontrada');
  });
});
