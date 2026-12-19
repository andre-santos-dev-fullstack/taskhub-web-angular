# Arquitetura do frontend

Visão das decisões de arquitetura do TaskHub Angular: como o código se organiza, como os dados
fluem da API até a tela e por que cada escolha foi feita. Os detalhes de autenticação estão em
[authentication.md](authentication.md); os contratos e as limitações da API, em
[api-contracts.md](api-contracts.md).

## Visão geral

```mermaid
flowchart LR
    subgraph Navegador
        F[features<br/>telas e regras de tela] --> S[core/services<br/>chamadas HTTP]
        F --> SH[shared<br/>componentes, forms, utils]
        L[layout<br/>sidebar, topbar] --> SH
        S --> I[core/interceptors<br/>token e erros]
        G[core/guards] --> A[core/auth<br/>sessão em signals]
        I --> A
    end
    I -->|/api/v1 via proxy| API[(TaskHub API<br/>Spring Boot)]
```

As dependências apontam para dentro: `features` usa `core` e `shared`; `shared` não conhece
nenhuma feature; `core` não conhece telas. Componentes nunca chamam `HttpClient` diretamente.

## Camadas

| Pasta | Responsabilidade | Não faz |
|---|---|---|
| `core/models` | Tipos dos contratos da API e regras que espelham o domínio (`isClosed`, `isOverdue`, transições de status, limites de tamanho) | Chamadas HTTP, lógica de tela |
| `core/services` | Uma classe por recurso da API (`ProjectService`, `TaskService`, `UserService`), sem estado | Guardar estado, exibir mensagens |
| `core/http` | `ApiError` (a forma única dos erros), paginação completa, montagem de query string | — |
| `core/auth` | Sessão: estado em signals, persistência, login, cadastro, expiração | Desenhar telas |
| `core/interceptors` | Token Bearer e tratamento central de erros | Decidir como mostrar o erro |
| `core/guards` | Acesso às áreas (`canMatch`) e confirmação de saída de formulário | — |
| `shared` | Componentes genéricos, validadores e mensagens de formulário, ícones, rótulos, utilitários | Conhecer uma feature específica |
| `layout` | Casca das telas autenticadas e das públicas | Regra de negócio |
| `features` | Uma pasta por funcionalidade, com rotas, telas e o que só ela usa | Ser importada por outra feature |

## Fluxo de dados

**Leitura.** As telas usam `rxResource`: os parâmetros vêm de signals (inputs de rota, filtros), o
`stream` chama o serviço, e o template lê `isLoading()`, `error()`, `hasValue()` e `value()`.
Mudou um parâmetro, a requisição anterior é cancelada e a nova sai sozinha. As telas não fazem
subscription manual para carregar dados.

```mermaid
sequenceDiagram
    participant URL
    participant Tela as Tela (signals)
    participant R as rxResource
    participant S as Service
    participant API
    URL->>Tela: ?page=2&search=site (inputs de rota)
    Tela->>R: params = computed(query)
    R->>S: list(query)
    S->>API: GET /projects?page=2&search=site
    API-->>R: PageResponse
    R-->>Tela: value(), isLoading(), error()
```

**Escrita.** Formulários (Reactive Forms tipados) chamam o serviço; sucesso mostra toast e navega;
erro chega como `ApiError` e vai para o campo (`applyServerErrors`) ou para um alerta no topo.
Mudanças pontuais (status e prioridade de tarefa, arquivar projeto) atualizam o dado local com a
resposta da API, sem recarregar a lista.

**Estado.** Não há store global. O único estado compartilhado é a sessão (`AuthStateService`, em
signals). O resto é estado local da tela ou está na URL.

## Estado na URL

Página, busca, filtros, ordenação e o projeto selecionado ficam na query string e chegam às telas
como inputs (`withComponentInputBinding`). Consequências:

- o link pode ser compartilhado e recarregado sem perder o contexto;
- o "voltar" do navegador desfaz um filtro;
- valor inválido na URL cai no padrão, em vez de virar erro.

A busca espera 350 ms sem digitação antes de atualizar a URL.

## Rotas

- **Lazy loading** em dois níveis: os dois layouts (`MainLayout`, `AuthLayout`) e cada feature são
  chunks próprios. Quem abre o login não baixa a sidebar.
- **Guards com `canMatch`**: sem sessão, a rota nem casa, e o chunk da área protegida não é baixado.
  O destino vai em `returnUrl`, aceito só se for caminho interno.
- **Resolvers** carregam o projeto ou a tarefa antes da tela abrir; 404/403 viram aviso e retorno
  à lista. O título do projeto e os dados dividem a mesma requisição.
- **Breadcrumb** derivado do `title` de cada nível da rota, sem lista paralela de caminhos.

## Erros HTTP

O `apiErrorInterceptor` converte toda falha em `ApiError` com mensagem pronta (o `detail` da API,
em português, ou uma mensagem por status; em 5xx, sempre genérica). O 401 numa chamada autenticada
encerra a sessão ali mesmo. Cada tela decide onde mostrar o erro: campo, alerta, toast ou estado
vazio com "Tentar novamente".

## Componentes compartilhados

| Componente | Papel |
|---|---|
| `Button` (`button[appButton]`) | Estado de carregamento sobre o `<button>` nativo |
| `Modal` | `<dialog>` nativo: foco preso, Esc, retorno do foco |
| `ConfirmDialog` + `ConfirmService` | Confirmação por `await confirm.ask(...)`, sem `confirm()` nativo |
| `DataTable` + `DataColumn` | Tabela paginada com colunas por template tipado; vira cartões no celular |
| `Pagination` | Total de registros ("57 registros") e páginas com reticências |
| `Toast` + `ToastService` | Notificações; erro é anunciado de imediato ao leitor de tela |
| `Loading`, `EmptyState`, `PageHeader`, `StatusBadge`, `Breadcrumb`, `BrandLogo` | Peças de tela |
| `FieldError`, `PasswordToggle` | Mensagem de campo e mostrar/ocultar senha |

Componente genérico só foi criado quando havia reutilização real: o `DataTable`, por exemplo, só
apareceu quando a segunda lista (tarefas) existiu.

## Estilo

- **Tokens** em `src/styles/_tokens.scss`: cores, tipografia, espaçamentos, bordas, sombras e
  pontos de quebra. Os pares de cor têm o contraste WCAG AA medido e anotado.
- O **Bootstrap 5.3** é compilado a partir do SCSS com os tokens, importando só os módulos usados.
- Componentes usam **propriedades CSS `--th-*`** ou classes do Bootstrap; nenhum escreve cor literal.
- **Ícones** Lucide por um registro central (`shared/icons.ts`) e um único componente dinâmico:
  os componentes por ícone repetiriam o template de SVG, ~4,5 kB cada no bundle.

## Acessibilidade

Labels em todos os campos, mensagens de erro ligadas por `aria-describedby`, foco visível, link
"Ir para o conteúdo", foco movido para o conteúdo ao trocar de tela, `aria-current` no menu e na
paginação, rótulos ocultos em botões só de ícone, e contraste AA nas cores de texto.

## Testes

Vitest com `TestBed`. A maior parte testa **comportamento pelas rotas reais**
(`RouterTestingHarness` + `HttpTestingController`): a URL leva os filtros à API, o 401 encerra a
sessão, o resolver redireciona no 404, o formulário mostra o erro da API no campo. Funções puras
(indicadores do dashboard, paginação, datas, validadores) têm testes diretos. O fluxo completo
também foi conferido no navegador contra a API real.

## Decisões e limitações

| Decisão | Motivo | Custo |
|---|---|---|
| Token no `sessionStorage` | Pedido do escopo; some ao fechar a aba | Exposto a XSS (ver authentication.md) |
| Indicadores do dashboard calculados no frontend | A API não tem endpoint de estatísticas | Uma requisição por projeto; cresce com o número de projetos |
| Tarefas sempre filtradas por projeto | A API não lista tarefas fora de um projeto | Não há visão "todas as tarefas" |
| Sem store global (NgRx etc.) | Só a sessão é compartilhada; signals bastam | — |
| Orçamento de aviso do bundle em 600 kB | ~385 kB são o próprio Angular e o RxJS | Ver o README |
