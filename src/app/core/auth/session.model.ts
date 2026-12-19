import { IsoDateTime, User } from '../models';

/** Sessão autenticada: o token de acesso, quando ele expira e o usuário dono dele. */
export interface Session {
  accessToken: string;
  expiresAt: IsoDateTime;
  user: User;
}

/** Sessão ainda utilizável no instante `now`. */
export function isSessionValid(session: Session, now = Date.now()): boolean {
  return Date.parse(session.expiresAt) > now;
}
