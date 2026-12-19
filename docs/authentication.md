# Autenticação no frontend

Integração com a autenticação JWT da TaskHub API (`/api/v1/auth`). A API emite só um access token
(sem refresh token), com validade configurada no servidor (`JWT_EXPIRATION`, padrão 1 hora).

## Peças

| Peça | Arquivo | Responsabilidade |
|---|---|---|
| `AuthApiService` | `core/auth/auth-api.service.ts` | Chamadas HTTP de `/auth` (register, login, me). Sem estado. |
| `AuthStateService` | `core/auth/auth-state.service.ts` | Estado da sessão em signals: usuário, token, se está autenticado. |
| `SessionStorage` | `core/auth/session-storage.ts` | Grava e lê a sessão no `sessionStorage`, validando o formato. |
| `AuthService` | `core/auth/auth.service.ts` | Casos de uso: entrar, cadastrar, sair, restaurar, expirar. |
| `authGuard` / `guestGuard` | `core/guards/auth.guards.ts` | Área autenticada só com sessão; login e cadastro só sem. |
| `authTokenInterceptor` | `core/interceptors/` | `Authorization: Bearer {token}` nas chamadas da API. |
| `apiErrorInterceptor` | `core/interceptors/` | Erros HTTP viram `ApiError`; 401 encerra a sessão. |

## Fluxos

**Login.** `POST /auth/login` devolve `accessToken`, `expiresAt` e o usuário. A sessão é gravada e
um timer encerra a sessão no instante de `expiresAt`. Depois do login, a navegação segue para o
`returnUrl` (só caminhos internos são aceitos, para evitar open redirect) ou para o dashboard.

**Cadastro.** `POST /auth/register` devolve o usuário, mas não um token. O frontend entra em
seguida com as mesmas credenciais. Se o cadastro passar e só esse login falhar, a pessoa vai para
a tela de login: a conta já existe, e tentar o cadastro de novo daria "e-mail já cadastrado".

**Ao abrir a aplicação.** Antes da primeira navegação, a sessão gravada é retomada se ainda não
venceu, e `GET /auth/me` relê o usuário em segundo plano (nome ou papel podem ter mudado).

**Fim da sessão.** Acontece por três caminhos: o usuário clica em "Sair"; o timer de expiração
dispara; ou a API responde 401 a uma chamada autenticada (token vencido, adulterado ou emitido com
outra chave). Nos dois últimos, aparece o aviso "Sua sessão expirou" e o login guarda o destino
para voltar a ele. O 401 do próprio login (senha errada) não encerra nada: é erro de formulário.

**Guards.** Usam `canMatch`: quem não pode entrar numa área nem baixa o chunk do layout dela.

## Erros da API

O `apiErrorInterceptor` converte toda falha em `ApiError` (`core/http/api-error.ts`), com:

- `status` e `code` (o `code` estável da API, ex.: `user.email_in_use`);
- `message` pronta para o usuário: o `detail` da API, em português, ou uma mensagem padrão por
  status; em 5xx, sempre a mensagem genérica, para não expor detalhe interno;
- `fieldErrors`: as mensagens por campo de um 400, que `applyServerErrors` leva para os controles
  do formulário.

Componentes não tratam `HttpErrorResponse`: recebem `ApiError` e decidem onde exibir.

## Armazenamento do token e riscos

O token fica no `sessionStorage`, como pede o escopo deste projeto de portfólio. É uma escolha com
riscos conhecidos:

| Risco | Consequência | Mitigação aqui |
|---|---|---|
| XSS | Qualquer script que rode na página lê o `sessionStorage` e leva o token. | Angular escapa interpolações e sanitiza bindings; o código não usa `innerHTML` nem `bypassSecurityTrust*`. |
| Token copiado | Vale até expirar: a API não tem revogação. | Validade curta no servidor; `sessionStorage` some ao fechar a aba (menor exposição que `localStorage`). |
| Abas | Cada aba tem a sua sessão; abrir um link em aba nova pede login de novo. | Comportamento aceito em troca da exposição menor. |

**O que um ambiente de produção deveria ter:** o token num cookie `HttpOnly; Secure; SameSite`
emitido pela API (inacessível a JavaScript), com proteção CSRF, refresh token rotativo e uma
Content-Security-Policy restritiva no servidor que entrega o frontend. Isso exige mudanças na API e
fica fora do escopo atual.
