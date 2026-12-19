import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { startTestSession } from '../../../testing/auth';

describe('MainLayout', () => {
  let harness: RouterTestingHarness;
  let page: HTMLElement;

  const sidebarIsOpen = () => page.querySelector('app-sidebar')!.classList.contains('is-open');
  const menuButton = () => page.querySelector<HTMLButtonElement>('app-topbar .menu-button')!;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    startTestSession();
    harness = await RouterTestingHarness.create('/dashboard');
    page = harness.routeNativeElement!;
  });

  it('abre o menu pelo botão da topbar e reflete o estado em aria-expanded', () => {
    expect(sidebarIsOpen()).toBe(false);

    menuButton().click();
    harness.detectChanges();

    expect(sidebarIsOpen()).toBe(true);
    expect(menuButton().getAttribute('aria-expanded')).toBe('true');
    expect(page.querySelector('.backdrop')).not.toBeNull();
  });

  it('fecha o menu ao navegar', async () => {
    menuButton().click();
    harness.detectChanges();

    await harness.navigateByUrl('/projects');

    expect(sidebarIsOpen()).toBe(false);
  });

  it('fecha o menu com Esc e ao tocar fora', () => {
    menuButton().click();
    harness.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    harness.detectChanges();
    expect(sidebarIsOpen()).toBe(false);

    menuButton().click();
    harness.detectChanges();
    page.querySelector<HTMLElement>('.backdrop')!.click();
    harness.detectChanges();
    expect(sidebarIsOpen()).toBe(false);
  });

  it('leva o foco ao conteúdo ao trocar de tela, mas não ao mudar só os filtros', async () => {
    const content = page.querySelector<HTMLElement>('#main-content')!;
    const search = document.createElement('input');
    document.body.append(search);

    await harness.navigateByUrl('/projects');
    await vi.waitFor(() => expect(document.activeElement).toBe(content));

    // Digitando na busca: a URL muda só na query string, e o foco tem de ficar no campo.
    search.focus();
    await harness.navigateByUrl('/projects?search=site');
    // Sem whenStable: a lista de projetos fica com a requisição pendente neste teste.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.activeElement).toBe(search);

    search.remove();
  });

  it('ao abrir o painel, o foco entra nele; ao fechar com Esc, volta ao botão do menu', async () => {
    menuButton().click();
    harness.detectChanges();
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(page.querySelector('app-sidebar .nav-item')),
    );

    // O botão do menu só aparece abaixo de 992 px; o ambiente de teste tem largura de desktop,
    // então se confere o pedido de foco, não o foco efetivo.
    const focus = vi.spyOn(menuButton(), 'focus');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    harness.detectChanges();

    expect(focus).toHaveBeenCalled();
  });
});
