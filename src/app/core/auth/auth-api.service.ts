import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { AuthResponse, LoginRequest, RegisterUserRequest, User } from '../models';

/**
 * Cadastro e login (`/auth`). Sem estado: quem guarda a sessão é o {@link AuthService}. As
 * chamadas do usuário já autenticado (`/auth/me`) ficam no UserService.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);

  register(request: RegisterUserRequest): Observable<User> {
    return this.http.post<User>(API_ENDPOINTS.auth.register, request);
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(API_ENDPOINTS.auth.login, request);
  }
}
