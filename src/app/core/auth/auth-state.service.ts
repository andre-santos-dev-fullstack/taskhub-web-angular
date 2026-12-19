import { computed, Injectable, inject, signal } from '@angular/core';
import { User } from '../models';
import { isSessionValid, Session } from './session.model';
import { SessionStorage } from './session-storage';

/**
 * Estado da sessão, em signals. Fonte única de "quem está logado" para guards, interceptor e
 * telas. Não faz chamadas HTTP nem navega: isso é papel do {@link AuthService}.
 */
@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly storage = inject(SessionStorage);
  private readonly session = signal<Session | null>(null);

  readonly user = computed(() => this.session()?.user ?? null);
  readonly accessToken = computed(() => this.session()?.accessToken ?? null);
  readonly expiresAt = computed(() => this.session()?.expiresAt ?? null);
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');

  /** Há sessão e o token ainda não expirou (conferido no momento da leitura). */
  isAuthenticated(): boolean {
    const session = this.session();
    return session !== null && isSessionValid(session);
  }

  start(session: Session): void {
    this.session.set(session);
    this.storage.write(session);
  }

  /** Recupera a sessão gravada, se ainda válida. Sessão vencida é descartada. */
  restore(): Session | null {
    const stored = this.storage.read();

    if (stored && isSessionValid(stored)) {
      this.session.set(stored);
      return stored;
    }
    this.clear();
    return null;
  }

  /** Troca os dados do usuário mantendo o token (ex.: após editar o perfil ou reler `/me`). */
  updateUser(user: User): void {
    const current = this.session();
    if (current) {
      this.start({ ...current, user });
    }
  }

  clear(): void {
    this.session.set(null);
    this.storage.clear();
  }
}
