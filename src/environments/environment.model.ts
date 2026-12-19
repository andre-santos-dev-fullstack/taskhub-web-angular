/** Formato comum dos arquivos de environment, para que os dois não divirjam. */
export interface Environment {
  readonly production: boolean;
  /** Prefixo de todas as rotas da API, incluindo a versão (`/api/v1`). */
  readonly apiBaseUrl: string;
}
