import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../config/api-endpoints';
import { UpdateProfileRequest, User } from '../models';

/** Chamadas HTTP do usuário autenticado (`/auth/me`). */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  me(): Observable<User> {
    return this.http.get<User>(API_ENDPOINTS.auth.me);
  }

  /** Só o nome é editável na API; e-mail e senha não têm endpoint de alteração. */
  updateProfile(request: UpdateProfileRequest): Observable<User> {
    return this.http.put<User>(API_ENDPOINTS.auth.me, request);
  }
}
