# TaskHub Frontend — Angular Edition

Interface web da [TaskHub API — Java Edition](../README.md), construída com **Angular 22**,
**TypeScript** e **Bootstrap 5**.

> **Status:** Etapas 0 e 1 concluídas (estrutura, contratos da API tipados, identidade visual e
> layout). As telas funcionais ainda não existem; as rotas mostram uma página provisória dentro do
> layout.

## Stack

| Área | Tecnologia |
|---|---|
| Framework | Angular 22 — componentes standalone, zoneless, Signals |
| Linguagem | TypeScript 6 (modo estrito + `strictTemplates`) |
| UI | Bootstrap 5.3 (SCSS, só os módulos usados), Lucide Icons, Inter + Manrope |
| HTTP / estado | HttpClient (fetch), RxJS, Signals |
| Qualidade | ESLint (angular-eslint), Prettier, Vitest |

## Como executar

Pré-requisitos: Node.js 22+ e a API rodando em `http://localhost:8080` (veja o README da raiz).

```bash
cd frontend
npm install
npm start          # http://localhost:4200
```

O `ng serve` encaminha `/api/*` para `http://localhost:8080` (`proxy.conf.json`). Assim o navegador
fala com uma origem só e a API não precisa liberar CORS — ela não libera.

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
    │   ├── config/      Rotas da API num lugar só (api-endpoints.ts)
    │   ├── models/      Contratos da API tipados (DTOs, enums, paginação, ProblemDetails)
    │   └── services/    Serviços de aplicação (ex.: estratégia de título da aba)
    ├── layout/          Casca das telas: main-layout (sidebar, topbar, footer) e auth-layout
    ├── shared/
    │   ├── components/  Logo, breadcrumb, cabeçalho de página, estado vazio, toast, 404
    │   └── icons.ts     Registro dos ícones usados
    ├── features/        Uma pasta por funcionalidade, cada uma com suas rotas (lazy loading)
    │   └── auth/  dashboard/  projects/  tasks/  profile/
    ├── app.config.ts    Providers (router, HttpClient, TitleStrategy)
    └── app.routes.ts    Rotas de topo
```

As pastas previstas para as próximas etapas (`core/auth`, `core/guards`, `core/interceptors`,
`shared/pipes`…) são criadas quando o primeiro arquivo delas existir. Os contratos e as
limitações encontradas na API estão em [docs/api-contracts.md](docs/api-contracts.md).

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

**Layout.** Sidebar fixa a partir de 992 px; abaixo disso vira painel deslizante (fecha ao navegar,
com Esc ou tocando fora). Topbar com trilha de navegação gerada do `title` das rotas. Login e
cadastro usam um layout próprio, com painel da marca no desktop.

**Ícones.** Lucide, pelos dados do pacote `lucide` e um único componente (`svg[lucideIcon]`).
Os componentes por ícone do `@lucide/angular` repetem o template de SVG em cada ícone, cerca de
4,5 kB por ícone no bundle.
