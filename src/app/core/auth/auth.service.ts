import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, catchError, map, switchMap, tap } from 'rxjs';
import { ToastService } from '../../shared/components/toast/toast.service';
import { LoginRequest, RegisterUserRequest, User } from '../models';
import { UserService } from '../services/user.service';
import { AuthApiService } from './auth-api.service';
import { AuthStateService } from './auth-state.service';
import { Session } from './session.model';

export const LOGIN_ROUTE = '/auth/login';
export const HOME_ROUTE = '/dashboard';

/** Por que a sessão acabou; define a mensagem mostrada no login. */
export type LogoutReason = 'user' | 'expired';

/** Maior atraso aceito por `setTimeout` (~24,8 dias); acima disso ele dispara na hora. */
const MAX_TIMER_MS = 2 ** 31 - 1;

/**
 * Casos de uso da autenticação: cadastrar, entrar, sair, restaurar a sessão e encerrá-la quando
 * o token expira. Não há refresh token na API: token vencido leva de volta ao login.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApiService);
  private readonly users = inject(UserService);
  private readonly state = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  login(credentials: LoginRequest): Observable<User> {
    return this.api.login(credentials).pipe(
      map((response): Session => ({
        accessToken: response.accessToken,
        expiresAt: response.expiresAt,
        user: response.user,
      })),
      tap((session) => this.startSession(session)),
      map((session) => session.user),
    );
  }

  /**
   * Cadastra e já entra com as mesmas credenciais: a API devolve o usuário, mas não um token.
   *
   * Se o cadastro passar e só o login falhar, a conta já existe: tentar de novo daria "e-mail já
   * cadastrado". Nesse caso a pessoa vai para o login, e o Observable completa sem valor.
   */
  register(request: RegisterUserRequest): Observable<User> {
    return this.api.register(request).pipe(
      switchMap(() =>
        this.login({ email: request.email, password: request.password }).pipe(
          catchError(() => {
            this.toast.success('Conta criada. Entre com seu e-mail e senha.');
            void this.router.navigate([LOGIN_ROUTE]);
            return EMPTY;
          }),
        ),
      ),
    );
  }

  logout(reason: LogoutReason = 'user'): void {
    const wasAuthenticated = this.state.user() !== null;
    this.endSession();

    if (reason === 'expired' && wasAuthenticated) {
      this.toast.info('Sua sessão expirou. Entre novamente para continuar.');
    }

    // Quem caiu por expiração volta para onde estava (ou estava indo) depois de entrar de novo.
    // Durante a primeira navegação o `router.url` ainda é "/": o destino está na navegação em
    // andamento — é o caso do 401 no `/me` disparado ao abrir a aplicação.
    const returnUrl =
      reason === 'expired'
        ? (this.router.currentNavigation()?.extractedUrl.toString() ?? this.router.url)
        : undefined;
    void this.router.navigate([LOGIN_ROUTE], {
      queryParams:
        returnUrl && returnUrl !== '/' && !returnUrl.startsWith('/auth') ? { returnUrl } : {},
    });
  }

  /**
   * Chamado uma vez na inicialização: retoma a sessão gravada e, em segundo plano, relê o
   * usuário em `/me` (nome ou papel podem ter mudado). Se o token já não for aceito, o
   * interceptor trata o 401 e encerra a sessão.
   */
  restoreSession(): void {
    const session = this.state.restore();
    if (!session) {
      return;
    }

    this.scheduleExpiry(session);
    this.users.me().subscribe({
      next: (user) => this.state.updateUser(user),
      // Sem rede ou API fora: mantém a sessão gravada; o 401 já é tratado no interceptor.
      error: () => undefined,
    });
  }

  private startSession(session: Session): void {
    this.state.start(session);
    this.scheduleExpiry(session);
  }

  private endSession(): void {
    this.clearExpiryTimer();
    this.state.clear();
  }

  private scheduleExpiry(session: Session): void {
    this.clearExpiryTimer();
    const remaining = Date.parse(session.expiresAt) - Date.now();

    if (remaining <= MAX_TIMER_MS) {
      this.expiryTimer = setTimeout(() => this.logout('expired'), Math.max(remaining, 0));
    }
  }

  private clearExpiryTimer(): void {
    if (this.expiryTimer !== null) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
  }
}

/**
 * Só aceita destinos internos como `returnUrl`: um link `?returnUrl=//site.com` não pode levar o
 * usuário para fora da aplicação depois do login (open redirect).
 */
export function safeReturnUrl(value: string | null | undefined): string {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : HOME_ROUTE;
}
