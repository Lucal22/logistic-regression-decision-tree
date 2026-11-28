# Proposal: Implement SAD Futebol Frontend (`implement-sad-frontend`)

> **Change ID:** `implement-sad-frontend`
> **Status:** approved
> **Author:** Frontend Engineering / User Spec
> **Created:** 2026-11-25
> **Last Updated:** 2026-11-25

---

## Summary

Implementar o frontend completo do **Sistema de Apoio à Decisão (SAD) para Predição de Gols no Futebol** em Next.js 16 (App Router), React 19, TypeScript e Tailwind CSS 4, migrando a estrutura existente de `frontend/app/` para `frontend/src/` e integrando todas as telas aos endpoints REST do backend Java Spring Boot (`http://localhost:8080/api`).

## Motivation

O projeto possui atualmente o backend Spring Boot (`backend/`) conectado à API de Machine Learning Python FastAPI (`scikit-learn`) e ao PostgreSQL, porém o diretório `frontend/` contém apenas o template inicial do `create-next-app` em `frontend/app/`, sem tipagens de contrato, cliente HTTP, componentes analíticos ou interface de usuário para simulação, avaliação em lote, métricas globais e histórico.

## Scope

### In Scope
- Instalação de `lucide-react` em `frontend/package.json`.
- Configuração de `frontend/.env.local` com `NEXT_PUBLIC_API_URL=http://localhost:8080/api`.
- Migração da estrutura `frontend/app/` para `frontend/src/app/` (incluindo `favicon.ico`, `globals.css`, `layout.tsx`, `page.tsx`) e atualização de `frontend/tsconfig.json` (`"@/*": ["./src/*"]`).
- Criação das tipagens em `frontend/src/types/sad.ts` e cliente HTTP em `frontend/src/services/api.ts` com tratamento de erros `400`, `503` e falhas de rede.
- Barra de navegação global (`Navbar`) no `layout.tsx` em identidade visual Clean SaaS Analítico (tema claro).
- Homepage (`/`) com Hero Section, fluxo em 3 passos, cards explicativos dos modelos e arquitetura técnica.
- Painel SAD (`/painel`) com suporte a `?tab=simulador|teste-manual|metricas|historico` e as 4 abas:
  - Simulador de Partida (presets, inputs validados, slider sincronizado de posse de bola, segmented control de local, veredito SAD e comparativo lado a lado).
  - Teste Manual em Lote (tabela editável, "+ Adicionar Partida", "Carregar 12 Cenários Padrão" balanceado 6/6, "Executar Avaliação do Lote" e resultados com `MetricasModeloCard`).
  - Métricas dos Dados Coletados (`GET /api/modelos/metricas` com `MetricasModeloCard`).
  - Histórico de Simulações (`GET /api/simulacoes` com botão atualizar e tabela formatada `pt-BR`).
- Componente compartilhado `MetricasModeloCard.tsx` com Acurácia, Precisão, Recall, F1-Score (`xx,x%`) e Matriz de Confusão 2x2 (`[[VN, FP], [FN, VP]]`).
- Atributos `data-testid` descritivos em todos os inputs, botões de ação, abas e cards de resultado para testes E2E (Playwright).

### Out of Scope
- Alterações no backend Java Spring Boot (`backend/`), no serviço FastAPI (`ml/`) ou no schema do banco PostgreSQL.
- Instalação ou execução de suíte de testes E2E Playwright (a aplicação será preparada com `data-testid` e validada via `npm run lint`, `tsc --noEmit` e `npm run build`).
- Autenticação de usuários / login (endpoints públicos conforme `CorsConfig.java`).

## Proposed Solution

### Approach
1. **Migração e Configuração Base:** Mover os arquivos de `frontend/app/` para `frontend/src/app/`, atualizar `frontend/tsconfig.json` para resolver `@/*` em `./src/*`, configurar `frontend/.env.local` e instalar `lucide-react`. Em `globals.css` e `layout.tsx`, consolidar o tema claro Clean SaaS Analítico (`bg-slate-50`, cards `bg-white` com `border-slate-200`, tipografia `text-slate-900`/`text-slate-600`).
2. **Camada de Contratos e API (`src/types/sad.ts` e `src/services/api.ts`):** Definir interfaces TypeScript estritas espelhando os DTOs Java (`PartidaRequestDTO`, `SimulacaoResponseDTO`, `TesteManualRequestDTO`, `PythonTesteManualResponse`, `PythonMetricasResponse`, `PythonMetricasModeloDTO` incluindo `@JsonProperty("f1_score")`). O cliente HTTP lerá `process.env.NEXT_PUBLIC_API_URL` (fallback `http://localhost:8080/api`) e normalizará respostas `400` (`erro`/`detalhes`), `503` (`mensagem`) e respostas padrão do Spring (`message`, `error`, `detail`).
3. **Componentização e Roteamento App Router:** Criar `Navbar.tsx`, `ApiErrorAlert.tsx` e `MetricasModeloCard.tsx` reutilizáveis. Na rota `/painel`, envolver o componente cliente `PainelClient.tsx` em `<Suspense>` para compatibilidade com `useSearchParams()` e `cacheComponents: true` do Next.js 16, garantindo `npm run build` limpo.
4. **Validação e Acessibilidade E2E:** Aplicar validação client-side nos formulários (`chutes >= 0`, `passes >= 0`, `escanteios >= 0`, `posse` entre `0` e `100` convertida para `0.0–1.0` no envio, `local` restrito a `"mandante"` | `"visitante"`, `marcouGolReal` `0` | `1`) e adicionar `data-testid` consistentes em todos os elementos interativos e cards de resultado.

### Impacted Files
| File | Change Type | Notes |
|------|-------------|-------|
| `frontend/package.json` | Modify | Adicionar dependência `lucide-react` |
| `frontend/.env.local` | Create | Definir `NEXT_PUBLIC_API_URL=http://localhost:8080/api` |
| `frontend/tsconfig.json` | Modify | Atualizar `"@/*": ["./src/*"]` |
| `frontend/app/*` | Delete | Migrar `layout.tsx`, `page.tsx`, `globals.css`, `favicon.ico` para `frontend/src/app/` |
| `frontend/src/app/globals.css` | Create | Tema claro Tailwind v4 (`bg-slate-50`, `text-slate-900`) |
| `frontend/src/app/layout.tsx` | Create | Layout raiz `pt-BR` com `Navbar` global |
| `frontend/src/app/page.tsx` | Create | Homepage institucional/analítica |
| `frontend/src/app/painel/page.tsx` | Create | Rota `/painel` com `<Suspense>` para query param `?tab=` |
| `frontend/src/types/sad.ts` | Create | Tipagens TS dos contratos REST do Spring Boot |
| `frontend/src/services/api.ts` | Create | Cliente HTTP `fetch` com tratamento de erros `400`/`503` |
| `frontend/src/components/Navbar.tsx` | Create | Barra de navegação global (`/` e `/painel`) |
| `frontend/src/components/MetricasModeloCard.tsx` | Create | Indicadores (`xx,x%`) + Matriz de Confusão 2x2 (`[[VN, FP], [FN, VP]]`) |
| `frontend/src/components/painel/ApiErrorAlert.tsx` | Create | Alerta visual para erros HTTP `400`/`503`/conexão |
| `frontend/src/components/painel/PainelClient.tsx` | Create | Gerenciador das 4 abas sincronizado com `?tab=` |
| `frontend/src/components/painel/SimuladorTab.tsx` | Create | Aba 1: Simulador de Partida (presets, inputs, veredito SAD e cards dos modelos) |
| `frontend/src/components/painel/TesteManualTab.tsx` | Create | Aba 2: Tabela editável, 12 cenários padrão (6/6), avaliação em lote |
| `frontend/src/components/painel/MetricasTab.tsx` | Create | Aba 3: Métricas globais via `GET /api/modelos/metricas` |
| `frontend/src/components/painel/HistoricoTab.tsx` | Create | Aba 4: Histórico via `GET /api/simulacoes` |

### Data Model Changes (if applicable)
Nenhuma alteração de banco de dados ou DTO no backend. No frontend (`frontend/src/types/sad.ts`), são criados os tipos espelho:
- `LocalPartida = "mandante" | "visitante"`
- `TendenciaOfensiva = "ALTA_EFICIENCIA" | "TENDENCIA_POSITIVA" | "DESEMPENHO_INCONSISTENTE" | "BAIXA_EFETIVIDADE"`
- `PartidaRequest`, `ModeloPredicao`, `SimulacaoResponse`
- `PartidaTesteManualItem`, `TesteManualRequest`, `TesteManualResponse`
- `MetricasModelo` (com `f1_score` e `matriz: [[number, number], [number, number]]`), `MetricasGlobaisResponse`
- `ApiErrorResponse` (`erro`, `detalhes`, `mensagem`, `status`)

## Acceptance Criteria

- [ ] **Given** o usuário acessa `/` **When** a página carrega **Then** a `Navbar` global, a Hero Section (com `data-testid="btn-acessar-painel"` e `data-testid="btn-ver-metricas-home"`), o fluxo em 3 passos, os cards dos modelos e o resumo da arquitetura são exibidos em tema claro (`bg-slate-50` / `bg-white`).
- [ ] **Given** o usuário clica em `btn-ver-metricas-home` ou acessa `/painel?tab=metricas` **When** o painel monta **Then** a aba `tab-metricas` é ativada automaticamente e consome `GET /api/modelos/metricas` renderizando ambos os modelos via `MetricasModeloCard`.
- [ ] **Given** o usuário está na aba `tab-simulador` **When** seleciona um preset (ex.: *"Pressão Mandante"*) ou preenche os campos (`posse` entre `0` e `100`) e clica em `btn-simular` **Then** `posseDeBola` é enviada dividida por `100` (`0.0–1.0`) para `POST /api/simulacoes` e a coluna direita exibe `card-veredito-sad`, `card-arvore-decisao` e `card-regressao-logistica` com badges semânticas e barras de probabilidade.
- [ ] **Given** o usuário informa posse de bola fora de `0–100` ou valores negativos **When** interage ou tenta simular **Then** a interface bloqueia o envio e exibe validação visual clara antes de chamar a API.
- [ ] **Given** a API retorna `400 Bad Request` (`erro`/`detalhes`) ou `503 Service Unavailable` (`mensagem`) ou erro de rede **When** qualquer requisição falha **Then** um alerta visual claro (`ApiErrorAlert`) exibe a mensagem e os detalhes ao usuário sem quebrar a UI.
- [ ] **Given** o usuário está na aba `tab-teste-manual` **When** clica em `btn-carregar-12-cenarios` **Then** a tabela é populada com 12 cenários editáveis balanceados (6 com `marcouGolReal = 1` e 6 com `marcouGolReal = 0`), permitindo adicionar/remover linhas e disparar `POST /api/simulacoes/test-manual` via `btn-executar-lote`, exibindo o total de partidas e `MetricasModeloCard` para ambos os modelos.
- [ ] **Given** o usuário está na aba `tab-historico` **When** a aba abre ou o botão `btn-atualizar-historico` é clicado **Then** `GET /api/simulacoes` é consultado e exibe ID, data/hora (`pt-BR`), predições de ambos os modelos, badge de `tendenciaOfensiva` e `recomendacaoTatica`.
- [ ] **Given** qualquer `MetricasModeloCard` é renderizado **When** recebe os dados do modelo **Then** formata Acurácia, Precisão, Recall e F1-Score em `xx,x%` e exibe a matriz `[[VN, FP], [FN, VP]]` em grid 2x2 com rótulos exatos de VN, FP, FN e VP.
- [ ] **Given** toda a aplicação está migrada para `frontend/src/` **When** executamos `npm run lint` e `npm run build` em `frontend/` **Then** ambos finalizam com código de saída `0` e sem erros de TypeScript.

## Defensive Security & Validation Considerations

### Input Validation
- Todos os campos numéricos (`chutes`, `passes`, `escanteios`) validam inteiros `>= 0` tanto em atributos HTML (`min={0}`, `step={1}`) quanto em lógica React antes do envio, espelhando `@Min(0)` de `PartidaRequestDTO` e `PartidaTesteManualItemDTO`.
- `posseDeBola` na UI aceita `0` a `100` (`%`), valida finitude e faixa `[0, 100]`, e só então converte para decimal `[0.0, 1.0]` (`Number((possePercent / 100).toFixed(4))`), espelhando `@DecimalMin("0.0")` e `@DecimalMax("1.0")`.
- `local` é restringido via type union `"mandante" | "visitante"` e controles fechados (Segmented Control / `<select>`), nunca texto livre.
- `marcouGolReal` no lote manual é restrito a `0 | 1` via seletor controlado (`Não (0)` / `Sim (1)`), e o envio é bloqueado se a lista `partidas` estiver vazia (`@NotEmpty`).

### Secret Isolation
- Nenhuma credencial, token ou URL sensível é hardcoded no código-fonte. A URL da API é configurada em `frontend/.env.local` (ignorado pelo `.gitignore` de `frontend/`) via `NEXT_PUBLIC_API_URL=http://localhost:8080/api`, sendo `http://localhost:8080/api` apenas URL pública local de desenvolvimento sem segredos.

### Authorization & Authentication Impact
- N/A — este frontend consome endpoints REST públicos do SAD em rede local (`CorsConfig.java` libera `/api/**` para `http://localhost:3000`); não há fluxo de autenticação, sessão ou controle de acesso nesta entrega.

### Other Security Risks
- Prevenção de XSS: nenhum uso de `dangerouslySetInnerHTML`; todos os textos vindos da API (`recomendacaoTatica`, `fatoresOfensivosIdentificados`, mensagens de erro) são renderizados via JSX escapado pelo React.
- Tratamento seguro de falhas externas: erros `400`, `503` ou falhas de conexão com o backend/ML são capturados e exibidos em UI sem expor stack traces internos.

## Testing Strategy & Shift-Left Plan

### Happy Path Tests
| Test ID | Scenario | Test Type | Expected Result |
|---------|----------|-----------|-----------------|
| TP-01 | Navegação `/` -> `/painel` e `/painel?tab=metricas` | Build + Render E2E-ready | Rotas compilam estaticamente/dinamicamente e abrem na aba correta via `data-testid` |
| TP-02 | Simulação com preset "Pressão Mandante" (`POST /api/simulacoes`) | Integration (manual/E2E) | Payload envia `posseDeBola: 0.65`, `local: "mandante"` e renderiza `card-veredito-sad` + 2 cards de modelo |
| TP-03 | Carregar 12 cenários padrão e executar lote (`POST /api/simulacoes/test-manual`) | Integration (manual/E2E) | 12 linhas balanceadas (6/6), conversão `% -> 0..1` e renderização dos dois `MetricasModeloCard` |
| TP-04 | Métricas globais (`GET /api/modelos/metricas`) e Histórico (`GET /api/simulacoes`) | Integration (manual/E2E) | Indicadores `xx,x%`, matriz `[[VN, FP], [FN, VP]]` e tabela `pt-BR` exibidos corretamente |

### Edge Case & Failure Mode Tests
| Test ID | Scenario | Test Type | Expected Result |
|---------|----------|-----------|-----------------|
| TE-01 | Valores negativos ou posse > 100 / < 0 no simulador ou lote | Validation (Client) | Mensagem de erro inline exibida; requisição HTTP não é disparada |
| TE-02 | Backend retorna `400 Bad Request` (`erro`/`detalhes`) ou `503 Service Unavailable` (`mensagem`) | Error Handling | `ApiErrorAlert` renderiza o erro estruturado de forma legível |
| TE-03 | Backend offline / falha de rede (`fetch` rejeitado) | Error Handling | `ApiErrorAlert` informa indisponibilidade de conexão sem quebrar o estado da página |
| TE-04 | Next.js 16 `cacheComponents: true` + `useSearchParams()` em `/painel` | Build Check (`npm run build`) | `<Suspense>` impede erro de prerender no build de produção |

### Test Commands
- **Typecheck:** `npx tsc --noEmit` (em `frontend/`)
- **Linter:** `npm run lint` (em `frontend/`)
- **Production Build:** `npm run build` (em `frontend/`)

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Next.js 16 (`cacheComponents: true`) falhar no build com `useSearchParams()` em `/painel` | High | High | Envolver `PainelClient` em `<Suspense>` na página `src/app/painel/page.tsx` e verificar com `npm run build` |
| Backend lançar `MlServiceUnavailableException` como `500` caso falte `@RestControllerAdvice` | Med | Med | Parser de erros em `src/services/api.ts` trata `{ erro, detalhes }` (`400`), `{ mensagem }` (`503`) e fallback Spring `{ message, error, detail }` para `500`/`503` |
| Migração `app/` -> `src/app/` quebrar imports ou `favicon.ico` | Low | Med | Atualizar `tsconfig.json` (`"@/*": ["./src/*"]`), mover todos os arquivos de `frontend/app/` para `frontend/src/app/` e remover `frontend/app/` |

## Delta Spec Stubs

- `specs/frontend-migration-config-delta.md` — Migração `frontend/app/` -> `frontend/src/app/`, `tsconfig.json`, `.env.local`, `package.json`, `globals.css`, `layout.tsx` e `Navbar.tsx`.
- `specs/sad-api-client-delta.md` — Contratos em `src/types/sad.ts` e cliente HTTP em `src/services/api.ts`.
- `specs/sad-home-and-simulator-delta.md` — Homepage (`src/app/page.tsx`) e Painel SAD Aba 1 (`SimuladorTab.tsx`).
- `specs/sad-batch-metrics-history-delta.md` — `MetricasModeloCard.tsx`, Aba 2 (`TesteManualTab.tsx`), Aba 3 (`MetricasTab.tsx`) e Aba 4 (`HistoricoTab.tsx`).

## References

- [SimulacaoController.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/controller/SimulacaoController.java)
- [ModeloController.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/controller/ModeloController.java)
- [CorsConfig.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/config/CorsConfig.java)
- [frontend/package.json](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/frontend/package.json)
- [frontend/next.config.ts](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/frontend/next.config.ts)
