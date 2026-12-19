import { Injectable } from '@angular/core';
import { Session } from './session.model';

const STORAGE_KEY = 'taskhub.session';

/**
 * Persistência da sessão em `sessionStorage`.
 *
 * Escolha consciente para um projeto de portfólio, com riscos conhecidos (detalhados em
 * docs/authentication.md):
 * - qualquer script que rode na página lê o token; uma falha de XSS o expõe;
 * - o token vale até expirar, mesmo se for copiado — a API não tem revogação nem refresh token.
 *
 * `sessionStorage`, e não `localStorage`, porque some ao fechar a aba: a janela de exposição é
 * menor. A alternativa mais segura (cookie HttpOnly emitido pela API) exigiria mudar a API.
 *
 * Leitura e escrita toleram storage indisponível (modo privado, cota, bloqueio): a aplicação
 * segue funcionando, só sem sobreviver a um recarregamento.
 */
@Injectable({ providedIn: 'root' })
export class SessionStorage {
  read(): Session | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      return isSession(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  write(session: Session): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Storage indisponível: a sessão vale só enquanto a página estiver aberta.
    }
  }

  clear(): void {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nada a limpar.
    }
  }
}

/** Confere o formato antes de confiar no que estava gravado (pode ter sido editado à mão). */
function isSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<Session>;
  return (
    typeof candidate.accessToken === 'string' &&
    typeof candidate.expiresAt === 'string' &&
    typeof candidate.user === 'object' &&
    candidate.user !== null &&
    typeof candidate.user.id === 'string'
  );
}
