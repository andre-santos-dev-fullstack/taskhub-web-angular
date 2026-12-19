# TaskHub Frontend — Angular Edition

Interface web da [TaskHub API — Java Edition](../README.md), construída com **Angular 22**,
**TypeScript** e **Bootstrap 5**.

> **Status:** Etapa 0 concluída (estrutura, dependências, ambientes, rotas iniciais e contratos da
> API tipados). As telas ainda não existem; as rotas mostram uma página provisória.

## Stack

| Área | Tecnologia |
|---|---|
| Framework | Angular 22 — componentes standalone, zoneless, Signals |
| Linguagem | TypeScript 6 (modo estrito + `strictTemplates`) |
| UI | Bootstrap 5.3 (SCSS), Bootstrap Icons |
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
src/app/
├── core/
│   ├── config/      Rotas da API num lugar só (api-endpoints.ts)
│   ├── models/      Contratos da API tipados (DTOs, enums, paginação, ProblemDetails)
│   └── services/    Serviços de aplicação (ex.: estratégia de título da aba)
├── shared/
│   └── components/  Componentes reutilizáveis
├── features/        Uma pasta por funcionalidade, cada uma com suas rotas (lazy loading)
│   ├── auth/  dashboard/  projects/  tasks/  profile/
├── app.config.ts    Providers (router, HttpClient, TitleStrategy)
└── app.routes.ts    Rotas de topo
```

As pastas previstas para as próximas etapas (`core/auth`, `core/guards`, `core/interceptors`,
`layout/`, `shared/pipes`…) são criadas quando o primeiro arquivo delas existir. Os contratos e as
limitações encontradas na API estão em [docs/api-contracts.md](docs/api-contracts.md).
