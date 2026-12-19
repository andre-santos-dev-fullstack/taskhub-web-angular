# TaskHub Frontend — Angular Edition

Interface web da [TaskHub API — Java Edition](https://github.com/andre-santos-dev-fullstack/andre-santos-dev-fullstack-taskhub-api-java), construída com **Angular 22**,
**TypeScript** e **Bootstrap 5**.

> **Status:** Etapas 0 a 6 concluídas: autenticação JWT, dashboard, projetos, tarefas e perfil,
> integrados à API. Falta a revisão final da documentação (Etapa 7).

## Stack

| Área | Tecnologia |
|---|---|
| Framework | Angular 22 — componentes standalone, zoneless, Signals |
| Linguagem | TypeScript 6 (modo estrito + `strictTemplates`) |
| UI | Bootstrap 5.3 (SCSS, só os módulos usados), Lucide Icons, Inter + Manrope |
| HTTP / estado | HttpClient (fetch), RxJS, Signals |
| Qualidade | ESLint (angular-eslint), Prettier, Vitest |

## Como executar

Pré-requisitos: Node.js 22+ e a API rodando em `http://localhost:8080` (veja o README da API).

```bash
npm install
npm start          # http://localhost:4200
```

O `ng serve` encaminha `/api/*` para a API (`proxy.conf.mjs`). Assim o navegador fala com uma origem
só e a API não precisa liberar CORS — ela não libera. Se a API estiver em outra porta:

```bash
API_URL=http://localhost:8180 npm start
```

Para usar a aplicação, crie uma conta na tela de cadastro (`/auth/register`).

| Comando | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento com proxy para a API |
| `npm run build` | Build de produção em `dist/frontend` |
| `npm test` | Testes unitários (Vitest) |
| `npm run lint` | ESLint em `.ts` e `.html` |
| `npm run format` / `format:check` | Prettier |

## Configuração

A URL base da API fica em `src/environments/`:

| Arquivo | `apiBaseUrl` | Uso |
|---|---|---|
| `environment.development.ts` | `/api/v1` | `ng serve`, via proxy |
| `environment.ts` | `/api/v1` | build de produção, servido no mesmo domínio da API ou atrás de proxy reverso |

## Estrutura

```
src/
├── styles/            Tema: tokens, Bootstrap tematizado, base, padrões visuais, mixins
├── styles.scss        Ponto de entrada dos estilos globais
└── app/
    ├── core/
    │   ├── auth/          Sessão JWT: AuthService, AuthStateService, AuthApiService, storage
    │   ├── guards/        authGuard e guestGuard
    │   ├── interceptors/  Token Bearer e tratamento central de erros HTTP
    │   ├── http/          ApiError: a forma única dos erros da API para as telas
    │   ├── config/        Rotas da API num lugar só (api-endpoints.ts)
    │   ├── models/        Contratos da API tipados (DTOs, enums, paginação, ProblemDetails)
    │   └── services/      ProjectService, TaskService, UserService e a estratégia de título
    ├── layout/          Casca das telas: main-layout (sidebar, topbar, menu do usuário) e auth-layout
    ├── shared/
    │   ├── components/  Botão, modal, confirmação, paginação, badge, toast, estados vazio e carregando…
    │   ├── forms/       Validadores, mensagens de erro, erros da API nos campos, campo de senha
    │   └── icons.ts     Registro dos ícones usados
    ├── features/        Uma pasta por funcionalidade, cada uma com suas rotas (lazy loading)
    │   └── auth/  dashboard/  projects/  tasks/  profile/
    ├── app.config.ts    Providers (router, HttpClient + interceptors, sessão, TitleStrategy)
    └── app.routes.ts    Rotas de topo, com guards
src/testing/          Utilitários dos testes unitários
```

Documentação complementar:

- [docs/api-contracts.md](docs/api-contracts.md): endpoints, regras e limitações da API;
- [docs/authentication.md](docs/authentication.md): fluxo de autenticação, erros e os riscos de
  guardar o token no navegador.

## Telas

| Rota | Tela |
|---|---|
| `/auth/login`, `/auth/register` | Login e cadastro |
| `/dashboard` | Indicadores e itens recentes |
| `/projects` | Lista com busca, filtro de status, ordenação e paginação (estado na URL) |
| `/projects/new`, `/projects/:id/edit` | Criação e edição |
| `/projects/:id` | Detalhe, arquivar/reativar, excluir e atalho para as tarefas |
| `/tasks?project=` | Tarefas do projeto: busca, filtros de status e prioridade, ordenação, paginação; status e prioridade mudam na linha |
| `/tasks/new`, `/tasks/:projectId/:taskId/edit` | Criação e edição (título, descrição, prazo; prioridade na criação) |
| `/profile` | Dados da conta e edição do nome (pelo menu do usuário) |

Formulários pedem confirmação antes de sair com alterações não salvas. No celular, as tabelas
viram cartões, com o nome da coluna ao lado de cada valor.

## Tamanho do pacote

O pacote inicial tem cerca de 500 kB (110 kB comprimido). Quase tudo é o próprio framework:
Angular, Router e RxJS somam ~385 kB, e o código da aplicação no pacote inicial, ~15 kB. Layouts,
telas e o diálogo de confirmação carregam sob demanda. Por isso o aviso de orçamento do
`angular.json` está em 600 kB (o padrão da CLI é 500 kB); o limite de erro continua em 1 MB.

## Identidade visual

Padrão Bem na Web: coral como cor principal, teal como secundária, neutros frios e fundo claro.
Todo valor visual (cor, fonte, espaçamento, borda, sombra, ponto de quebra) nasce em
`src/styles/_tokens.scss` e chega aos componentes de dois jeitos:

- pelas classes do Bootstrap, já tematizadas em `_bootstrap-theme.scss`;
- pelas propriedades CSS `--th-*` (emitidas em `_base.scss`), usadas nos estilos dos componentes.

Componentes não escrevem cor literal. Os pares de cor foram medidos contra o WCAG 2.1 AA
(4,5:1); a tabela está no topo de `_tokens.scss`.

| Papel | Cor | Uso |
|---|---|---|
| Primária | coral `#C93C29` | botões e links |
| Marca | coral `#F0604D` | logotipo e detalhes (sem contraste para texto) |
| Secundária | teal `#0B766D` | ações secundárias |
| Perigo | carmim `#BE123C` | exclusão; distinto do coral da ação principal |

**Layout.** Sidebar branca, no mesmo desenho do TaskHub Vue (item ativo em coral suave, com barra
coral à esquerda), com Dashboard, Projetos e Tarefas; o perfil fica no menu do usuário, na topbar. Fixa a partir de 992 px; abaixo disso vira painel deslizante (fecha ao navegar,
com Esc ou tocando fora). Topbar com trilha de navegação gerada do `title` das rotas. Login e
cadastro usam um layout próprio, com painel da marca no desktop.

**Ícones.** Lucide, pelos dados do pacote `lucide` e um único componente (`svg[lucideIcon]`).
Os componentes por ícone do `@lucide/angular` repetem o template de SVG em cada ícone, cerca de
4,5 kB por ícone no bundle.
