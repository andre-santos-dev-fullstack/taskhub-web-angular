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

  it('redireciona a raiz para o dashboard e monta o título da aba', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(harness.routeNativeElement?.textContent).toContain('Dashboard');
    expect(TestBed.inject(Title).getTitle()).toBe('Dashboard · TaskHub');
  });

  it('mostra a página 404 para rota desconhecida', async () => {
    const harness = await RouterTestingHarness.create('/nao-existe');

    expect(harness.routeNativeElement?.textContent).toContain('Página não encontrada');
  });
});
