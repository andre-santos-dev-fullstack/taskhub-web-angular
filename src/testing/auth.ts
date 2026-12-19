import { TestBed } from '@angular/core/testing';
import { AuthStateService } from '../app/core/auth/auth-state.service';
import { User } from '../app/core/models';

/** Usuário fictício dos testes. */
export const TEST_USER: User = {
  id: '6f1c0a52-0000-4000-8000-000000000001',
  name: 'Ana Souza',
  email: 'ana@exemplo.com',
  role: 'USER',
  active: true,
  createdAt: '2026-12-19T10:00:00Z',
  updatedAt: '2026-12-19T10:00:00Z',
};

/** Inicia uma sessão válida por uma hora, para testes que navegam pela área autenticada. */
export function startTestSession(user: User = TEST_USER): void {
  TestBed.inject(AuthStateService).start({
    accessToken: 'token-de-teste',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    user,
  });
}
