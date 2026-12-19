import { IsoDateTime, Uuid } from './api.types';

/** `Role` da API. O cadastro público sempre cria `USER`. */
export type Role = 'USER' | 'ADMIN';

/** `UserResponse` da API. */
export interface User {
  id: Uuid;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}

/** `RegisterUserRequest` — `POST /auth/register` (responde 201 com {@link User}). */
export interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
}

/** `LoginRequest` — `POST /auth/login`. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** `AuthResponse` — resposta do login. Não há refresh token. */
export interface AuthResponse {
  accessToken: string;
  /** Sempre `Bearer`. */
  tokenType: string;
  expiresAt: IsoDateTime;
  user: User;
}

/** `UpdateProfileRequest` — `PUT /auth/me`. Só o nome é editável. */
export interface UpdateProfileRequest {
  name: string;
}

/** Limites validados pela API (`User`, `RegisterUserRequest`), repetidos para validar no formulário. */
export const USER_LIMITS = {
  nameMaxLength: 150,
  emailMaxLength: 254,
  passwordMinLength: 8,
  /** BCrypt aceita até 72 bytes; acentos ocupam mais de um byte, e a API confere os bytes. */
  passwordMaxLength: 72,
} as const;
