# TaskHub — Angular Edition

Interface web da [TaskHub API — Java Edition][api], para gerenciar projetos e tarefas: autenticação
JWT, dashboard com indicadores, projetos, tarefas com fluxo de status e prioridade, e perfil.

Projeto de portfólio. O objetivo é mostrar um frontend Angular atual organizado como produto:
arquitetura por funcionalidade, estado com Signals, integração real com uma API REST (sem mocks),
tratamento de erros centralizado, acessibilidade e testes de comportamento.

[api]: https://github.com/andre-santos-dev-fullstack/andre-santos-dev-fullstack-taskhub-api-java

## Funcionalidades

| Rota | Tela |
|---|---|
| `/auth/login`, `/auth/register` | Login e cadastro, com validação igual à da API e erros nos campos |
| `/dashboard` | Projetos, tarefas, pendentes, concluídas e atrasadas; projetos e tarefas recentes |
| `/projects` | Lista com busca, filtro de status, ordenação e paginação (estado na URL) |
| `/projects/new`, `/projects/:id/edit` | Criação e edição |
| `/projects/:id` | Detalhe, arquivar/reativar, exclusão lógica e atalho para as tarefas |
| `/tasks?project=` | Tarefas do projeto: busca, filtros de status e prioridade, ordenação e paginação; status e prioridade mudam na própria linha |
| `/tasks/new`, `/tasks/:projectId/:taskId/edit` | Criação e edição (título, descrição, prazo; prioridade na criação) |
| `/profile` | Dados da conta e edição do nome, pelo menu do usuário |

Também: confirmação antes de excluir e antes de sair com alterações não salvas, toasts de sucesso
e erro, estados de carregamento, vazio e erro com "Tentar novamente" em todas as listas, tabelas
que viram cartões no celular, e sessão que expira junto com o token.

## Tecnologias

| Área | Tecnologia |
|---|---|
| Framework | Angular 22: componentes standalone, zoneless, Signals, `rxResource`, `@defer` |
| Linguagem | TypeScript 6 em modo estrito, com `strictTemplates` |
| Formulários | Reactive Forms tipados |
| HTTP / reatividade | HttpClient (fetch) com interceptors funcionais, RxJS |
| UI | Bootstrap 5.3 (compilado do SCSS, só os módulos usados), Lucide Icons, Inter e Manrope |
| Qualidade | ESLint (angular-eslint), Prettier, Vitest |

## Arquitetura

Organização por funcionalidade, com dependências apontando para dentro:

```
features ──► core (serviços, sessão, interceptors, guards, modelos)
   │
   └──────► shared (componentes, formulários, utilitários)
```

- **Componentes não chamam HTTP**: cada recurso da API tem um serviço sem estado.
- **Telas carregam com `rxResource`**: parâmetros em signals; trocou o filtro, a requisição
  anterior é cancelada e a nova sai sozinha.
- **Sem store global**: só a sessão é compartilhada (`AuthStateService`, em signals); o resto é
  estado local ou está na URL.
- **Erros HTTP centralizados**: toda falha chega às telas como `ApiError`, com mensagem pronta e
  erros por campo; o 401 encerra a sessão num lugar só.
- **Rotas sob demanda**: layouts e funcionalidades em chunks próprios; guards com `canMatch`.

Detalhes, diagramas e decisões em [docs/architecture.md](docs/architecture.md).

## Estrutura de pastas

```
src/
├── styles/            Tema: tokens, Bootstrap tematizado, base, padrões visuais, mixins
├── styles.scss        Ponto de entrada dos estilos globais
├── environments/      URL base da API por ambiente
├── testing/           Utilitários dos testes unitários
└── app/
    ├── core/
    │   ├── auth/          Sessão JWT: AuthService, AuthStateService, AuthApiService, storage
    │   ├── guards/        authGuard, guestGuard e confirmação de saída de formulário
    │   ├── interceptors/  Token Bearer e tratamento central de erros HTTP
    │   ├── http/          ApiError, paginação completa, query string
    │   ├── config/        Rotas da API num lugar só (api-endpoints.ts)
    │   ├── models/        Contratos da API tipados e regras que espelham o domínio
    │   └── services/      ProjectService, TaskService, UserService, título da aba
    ├── layout/          Casca autenticada (sidebar, topbar, menu do usuário) e de autenticação
    ├── shared/
    │   ├── components/  Botão, modal, confirmação, tabela, paginação, badge, toast, estados…
    │   ├── forms/       Validadores, mensagens, erros da API nos campos, campo de senha
    │   ├── utils/       Datas, plural, iniciais
    │   ├── icons.ts     Registro dos ícones usados
    │   └── labels.ts    Rótulos em português dos status e prioridades
    ├── features/        auth/ dashboard/ projects/ tasks/ profile/ — rotas, telas e testes
    ├── app.config.ts    Providers: router, HttpClient + interceptors, sessão, locale pt-BR
    └── app.routes.ts    Rotas de topo, com guards
```

## Configuração do ambiente

Pré-requisitos: **Node.js 22.22+ ou 24.15+** e a TaskHub API rodando.

A URL base da API fica em `src/environments/` e é relativa (`/api/v1`) nos dois ambientes:

| Arquivo | Uso |
|---|---|
| `environment.development.ts` | `ng serve`: o proxy encaminha `/api` para a API |
| `environment.ts` | Build de produção: servido no mesmo domínio da API ou atrás de proxy reverso |

A API não habilita CORS, por isso o navegador sempre fala com uma origem só.

## Como executar

**1. Suba a API** (no repositório da [TaskHub API][api]; precisa só do Docker):

```bash
cp .env.example .env
docker compose up -d --build
```

Preencha `POSTGRES_PASSWORD` e `JWT_SECRET` no `.env` antes de subir (o README da API explica). A
API fica em `http://localhost:8080`.

**2. Suba o frontend** (neste repositório):

```bash
npm install
npm start
```

Abra `http://localhost:4200` e crie uma conta em **Criar conta**. Se a API estiver em outra porta:

```bash
API_URL=http://localhost:8180 npm start
```

| Comando | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento com proxy para a API |
| `npm run build` | Build de produção em `dist/frontend/browser` |
| `npm test` | Testes unitários (Vitest) |
| `npm run lint` | ESLint em `.ts` e `.html` |
| `npm run format` / `npm run format:check` | Prettier |

## Integração com a TaskHub API Java

| Recurso | Endpoints usados |
|---|---|
| Autenticação | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/me` |
| Projetos | `GET/POST /projects`, `GET/PUT/DELETE /projects/{id}` |
| Tarefas | `GET/POST /projects/{id}/tasks`, `GET/PUT/DELETE …/tasks/{taskId}`, `PATCH …/status`, `PATCH …/priority` |

- **JWT** enviado como `Authorization: Bearer {token}`, só nas chamadas da própria API. Sessão no
  `sessionStorage`, encerrada no instante de expiração do token (a API não tem refresh token).
  Fluxo completo e riscos de guardar o token no navegador em
  [docs/authentication.md](docs/authentication.md).
- **Erros** no formato `ProblemDetail` (RFC 9457) com `code` estável e erros por campo.
- **Regras espelhadas** no frontend para dar feedback antes do envio (senha forte, limites de
  tamanho, transições de status, prazo no passado); a API continua sendo quem decide.
- **Sem invenções**: a API não tem estatísticas nem listagem global de tarefas, então o dashboard
  calcula os indicadores a partir das listas reais, e as tarefas são vistas por projeto. Contratos,
  regras e limitações em [docs/api-contracts.md](docs/api-contracts.md).

## Build de produção

`npm run build` gera arquivos estáticos em `dist/frontend/browser`. Como a API não habilita CORS,
sirva o frontend e a API sob o mesmo domínio. Exemplo com nginx:

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;

    location /api/ {
        proxy_pass http://taskhub-api:8080;
    }

    # Rotas do Angular: qualquer caminho desconhecido volta para o index.html.
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

O pacote inicial tem cerca de 500 kB (112 kB comprimido), quase tudo do próprio framework: Angular,
Router e RxJS somam ~385 kB. Por isso o aviso de orçamento do `angular.json` está em 600 kB (o
padrão da CLI é 500 kB); o limite de erro continua em 1 MB.

## Identidade visual

Padrão Bem na Web: coral como cor principal, teal como secundária, neutros frios e fundo claro.
Todo valor visual nasce em `src/styles/_tokens.scss` e chega aos componentes pelas classes do
Bootstrap (tematizadas) ou pelas propriedades CSS `--th-*`. Componentes não escrevem cor literal,
e os pares de cor têm contraste WCAG AA medido e anotado nos tokens.

| Papel | Cor | Uso |
|---|---|---|
| Primária | coral `#C93C29` | botões e links |
| Marca | coral `#F0604D` | logotipo e detalhes (sem contraste para texto) |
| Secundária | teal `#0B766D` | ações secundárias |
| Perigo | carmim `#BE123C` | exclusão; distinto do coral da ação principal |

Sidebar branca no mesmo desenho do TaskHub Vue, com Dashboard, Projetos e Tarefas; o perfil fica
no menu do usuário. Abaixo de 992 px a sidebar vira painel deslizante.

## Documentação

- [docs/architecture.md](docs/architecture.md): camadas, fluxo de dados, rotas, componentes,
  estilo, acessibilidade, testes e decisões.
- [docs/authentication.md](docs/authentication.md): sessão JWT, erros e riscos do token no
  navegador.
- [docs/api-contracts.md](docs/api-contracts.md): endpoints, regras e limitações da API.

## Licença

[MIT](LICENSE)
