import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReplaySubject } from 'rxjs';
import { startTestSession } from '../../../testing/auth';
import { ApiError } from '../../core/http/api-error';
import { DashboardDataService } from './dashboard-data.service';
import { DashboardPage } from './dashboard-page';
import { DashboardSummary, summarize } from './dashboard-summary';

registerLocaleData(localePt);

const EMPTY_SUMMARY = summarize([], [], Date.now());

describe('DashboardPage', () => {
  let responses: ReplaySubject<DashboardSummary>;
  let fixture: ComponentFixture<DashboardPage>;
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(() => {
    responses = new ReplaySubject<DashboardSummary>(1);
    TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'pt-BR' },
        // Cada carga (inclusive "Tentar novamente") assina o `responses` da vez.
        { provide: DashboardDataService, useValue: { load: () => responses } },
      ],
    });
    startTestSession();
    fixture = TestBed.createComponent(DashboardPage);
    // Sem whenStable aqui: a carga pendente do resource manteria a aplicação "instável".
    fixture.detectChanges();
  });

  it('mostra o carregamento e depois os indicadores', async () => {
    expect(text()).toContain('Calculando o resumo');

    responses.next({
      ...EMPTY_SUMMARY,
      totalProjects: 3,
      activeProjects: 2,
      archivedProjects: 1,
      totalTasks: 8,
      pendingTasks: 4,
      doneTasks: 3,
      overdueTasks: 2,
      completionRate: 0.5,
    });
    await fixture.whenStable();

    expect(text()).toContain('Olá, Ana');
    expect(text()).toContain('2 ativos · 1 arquivado');
    expect(text()).toContain('50% das tarefas não canceladas');
    expect(fixture.nativeElement.querySelectorAll('app-stat-card').length).toBe(5);
  });

  it('sem projetos, convida a criar o primeiro em vez de mostrar zeros', async () => {
    responses.next(EMPTY_SUMMARY);
    await fixture.whenStable();

    expect(text()).toContain('Nenhum projeto ainda');
    expect(fixture.nativeElement.querySelector('app-stat-card')).toBeNull();
  });

  it('em caso de erro, mostra a mensagem da API e permite tentar de novo', async () => {
    responses.error(new ApiError(0, null, 'Não foi possível conectar à API.'));
    await fixture.whenStable();

    expect(text()).toContain('Não foi possível carregar o resumo');
    expect(text()).toContain('Não foi possível conectar à API.');

    responses = new ReplaySubject<DashboardSummary>(1);
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.btn-primary')!
      .click();
    fixture.detectChanges();
    responses.next(EMPTY_SUMMARY);
    await fixture.whenStable();

    expect(text()).toContain('Nenhum projeto ainda');
  });
});
