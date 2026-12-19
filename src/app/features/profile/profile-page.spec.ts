import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_USER, startTestSession } from '../../../testing/auth';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { API_ENDPOINTS } from '../../core/config/api-endpoints';
import { apiErrorInterceptor } from '../../core/interceptors/api-error.interceptor';
import { ProfilePage } from './profile-page';

registerLocaleData(localePt);

describe('ProfilePage', () => {
  let fixture: ComponentFixture<ProfilePage>;
  let http: HttpTestingController;

  const page = () => fixture.nativeElement as HTMLElement;
  const nameInput = () => page().querySelector<HTMLInputElement>('#profile-name')!;
  const saveButton = () => page().querySelector<HTMLButtonElement>('button[type="submit"]')!;

  function typeName(value: string): void {
    nameInput().value = value;
    nameInput().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'pt-BR' },
      ],
    });
    startTestSession();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfilePage);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('mostra os dados da sessão e só habilita salvar depois de uma alteração', () => {
    expect(page().textContent).toContain('ana@exemplo.com');
    expect(page().textContent).toContain('Usuário');
    expect(page().querySelector('.avatar')?.textContent?.trim()).toBe('AS');
    expect(nameInput().value).toBe(TEST_USER.name);
    expect(saveButton().disabled).toBe(true);

    typeName('Ana Paula Souza');
    expect(saveButton().disabled).toBe(false);
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });

  it('salva o nome aparado e atualiza a sessão (e com ela o menu do usuário)', async () => {
    typeName('  Ana Paula Souza ');
    saveButton().click();

    const update = http.expectOne({ method: 'PUT', url: API_ENDPOINTS.auth.me });
    expect(update.request.body).toEqual({ name: 'Ana Paula Souza' });
    update.flush({ ...TEST_USER, name: 'Ana Paula Souza' });
    await fixture.whenStable();

    expect(TestBed.inject(AuthStateService).user()?.name).toBe('Ana Paula Souza');
    expect(JSON.parse(sessionStorage.getItem('taskhub.session')!).user.name).toBe(
      'Ana Paula Souza',
    );
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });

  it('mostra no campo o erro de validação da API', async () => {
    typeName('X');
    saveButton().click();

    http.expectOne({ method: 'PUT', url: API_ENDPOINTS.auth.me }).flush(
      {
        title: 'Bad Request',
        status: 400,
        detail: 'Inválido',
        errors: { name: ['nome muito curto'] },
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(page().textContent).toContain('nome muito curto');
  });
});
