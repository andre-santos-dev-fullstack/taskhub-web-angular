# Contratos da TaskHub API usados pelo frontend

Levantados do código da API (`presentation/controller`, DTOs em `application/*`, enums em
`domain/*`), que é a origem do Swagger gerado pelo springdoc. Os tipos TypeScript correspondentes
estão em `src/app/core/models/` e as rotas em `src/app/core/config/api-endpoints.ts`.

Prefixo: `/api/v1`. Datas são `Instant` (ISO-8601 em UTC). Ids são UUID.

## Endpoints

| Método | Rota | Auth | Corpo → resposta |
|---|---|---|---|
| POST | `/auth/register` | pública | `RegisterUserRequest` → 201 `UserResponse` |
| POST | `/auth/login` | pública | `LoginRequest` → 200 `AuthResponse` |
| GET | `/auth/me` | JWT | → 200 `UserResponse` |
| PUT | `/auth/me` | JWT | `UpdateProfileRequest` → 200 `UserResponse` |
| GET | `/projects` | JWT | `?status&search&page&size&sort` → `PageResponse<ProjectResponse>` |
| GET | `/projects/{id}` | JWT | → `ProjectResponse` |
| POST | `/projects` | JWT | `CreateProjectRequest` → 201 `ProjectResponse` |
| PUT | `/projects/{id}` | JWT | `UpdateProjectRequest` → `ProjectResponse` |
| DELETE | `/projects/{id}` | JWT | → 204 (exclusão lógica) |
| GET | `/projects/{pid}/tasks` | JWT | `?status&priority&search&dueBefore&page&size&sort` → `PageResponse<TaskResponse>` |
| GET | `/projects/{pid}/tasks/{tid}` | JWT | → `TaskResponse` |
| POST | `/projects/{pid}/tasks` | JWT | `CreateTaskRequest` → 201 `TaskResponse` |
| PUT | `/projects/{pid}/tasks/{tid}` | JWT | `UpdateTaskRequest` → `TaskResponse` |
| PATCH | `/projects/{pid}/tasks/{tid}/status` | JWT | `{ status }` → `TaskResponse` |
| PATCH | `/projects/{pid}/tasks/{tid}/priority` | JWT | `{ priority }` → `TaskResponse` |
| DELETE | `/projects/{pid}/tasks/{tid}` | JWT | → 204 (exclusão lógica) |

## Regras que a interface precisa respeitar

- **Paginação** começa em 1 (`?page=1`), no pedido e na resposta. `size` padrão 20, máximo 100.
- **Ordenação**: um único critério, `?sort=campo,asc|desc`. Campo fora da lista → 400.
  Projetos: `createdAt` (padrão, desc), `updatedAt`, `name`. Tarefas: `createdAt` (padrão, desc),
  `dueDate`, `priority`, `title`, `status`.
- **Senha no cadastro**: 8 a 72 caracteres (e até 72 bytes), com maiúscula, minúscula e dígito.
- **Projeto** nasce `ACTIVE`; o status (`ACTIVE`/`ARCHIVED`) só muda pelo `PUT`. Projeto arquivado
  não recebe tarefas novas (409).
- **Tarefa** nasce `TODO`; prioridade padrão `MEDIUM`. Prazo no passado → 400. Tarefa encerrada
  (`DONE`/`CANCELLED`) não aceita `PUT` nem troca de prioridade (409).
- **Prazo** é um instante; o formulário trabalha com o dia e envia o fim dele no fuso do usuário
  (prazo "hoje" vale até 23:59). A API só valida prazo **novo**: no `PUT`, o mesmo instante de
  antes é aceito mesmo vencido. Por isso a edição reenvia o instante original quando o dia não
  muda; recalcular o fim do dia contaria como prazo novo e seria recusado numa tarefa atrasada.
- **Transições de status**: TODO → IN_PROGRESS, CANCELLED · IN_PROGRESS → TODO, DONE, CANCELLED ·
  DONE → IN_PROGRESS · CANCELLED → TODO. Fora disso → 409.
- **`urgencyScore`** é calculado pela API a cada leitura; o frontend só exibe.
- **ADMIN** vê e altera projetos de todos; USER, só os seus (os demais → 403).

## Erros

Toda falha vem como `ProblemDetail` (RFC 9457) com `code` estável e, em validação, `errors` por
campo. O frontend decide pelo `status`/`code`, nunca pelo texto de `detail`.

| Status | Quando | `code` (exemplos) |
|---|---|---|
| 400 | validação, parâmetro inválido, JSON malformado | `validation_failed`, `request.malformed` |
| 401 | token ausente, inválido ou expirado; login inválido | `auth.unauthenticated` |
| 403 | recurso de outro usuário | `auth.forbidden` |
| 404 | inexistente ou excluído | — |
| 409 | regra de estado ou concorrência | `persistence.conflict` |
| 500 | erro inesperado | `internal_error` |

## Limitações da API e como o frontend lida com elas

| Limitação | Consequência no frontend |
|---|---|
| Não há listagem global de tarefas: toda tarefa é aninhada no projeto. | A tela de tarefas filtra a partir de um projeto selecionado. O dashboard busca as tarefas projeto a projeto (até 4 projetos em paralelo). |
| Não há endpoint de estatísticas. | O dashboard busca as listas completas (páginas de 100) de projetos e de tarefas e calcula os indicadores no frontend (`features/dashboard/dashboard-summary.ts`), sem estimar nada. |
| Não há filtro de "atrasadas". | Atrasada = status `TODO` ou `IN_PROGRESS` com prazo antes de agora, calculado sobre as tarefas já carregadas. |
| Não há refresh token. | Token expirado (401) encerra a sessão e leva ao login. |
| A API não habilita CORS. | Em desenvolvimento, proxy do `ng serve`; em produção, mesmo domínio ou proxy reverso. |
| Só o nome do perfil é editável (`PUT /auth/me`). | A tela de perfil edita apenas o nome; e-mail e senha são somente leitura. |

**Custo do dashboard:** as páginas de `/projects` + as páginas de `/projects/{id}/tasks` de cada projeto. Com poucos projetos são poucas chamadas; cresce na proporção do número de projetos. Um endpoint de resumo na API (`GET /dashboard/summary`, por exemplo) reduziria isso a uma chamada. Contar com `totalItems` de consultas filtradas foi descartado: seriam ~6 chamadas por projeto e ainda faltariam as tarefas recentes.
