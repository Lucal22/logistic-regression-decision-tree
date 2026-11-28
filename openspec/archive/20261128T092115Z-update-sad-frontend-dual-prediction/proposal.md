# Proposal: Update SAD Futebol Frontend for Dual Prediction (`update-sad-frontend-dual-prediction`)

> **Change ID:** `update-sad-frontend-dual-prediction`
> **Status:** approved
> **Author:** Frontend Engineering / User Spec
> **Created:** 2026-11-28
> **Last Updated:** 2026-11-28

---

## Summary

Atualizar todo o frontend do **Sistema de Apoio à Decisão (SAD) Futebol** em `frontend/src/` (Next.js App Router, TypeScript e Tailwind CSS) para contemplar a evolução do backend Spring Boot (`http://localhost:8080/api`) e do microserviço Python FastAPI com **predição simultânea em duas frentes**: (1) **Predição de Gols (Binária)** (`0` = Não Marca Gol vs. `1` = Marca Gol) e (2) **Predição de Resultado da Partida (Multiclasse)** (`0` = `DERROTA`, `1` = `EMPATE`, `2` = `VITORIA`), preservando a identidade visual **Clean SaaS Analítico (tema claro)** e todos os `data-testid` existentes.

## Motivation

O frontend atual (implementado na mudança `implement-sad-frontend`) consome apenas a predição binária de gols com contratos planos (`arvoreDecisao` / `regressaoLogistica` direto em `SimulacaoResponse` e matrizes 2x2). Como o backend Java Spring Boot passou a retornar grupos aninhados `predicaoGol` e `predicaoResultado` em `/api/simulacoes`, `/api/simulacoes/test-manual` e `/api/modelos/metricas`, o frontend precisa ser atualizado para refletir exatamente os novos contratos JSON, exibir comparações de gols e resultados da partida, suportar matrizes de confusão 2x2 e 3x3 e permitir o envio de `resPartida` nos testes manuais em lote.

## Scope

### In Scope
- Atualização de títulos, metadados e textos institucionais em `src/app/layout.tsx`, `src/components/Navbar.tsx` e `src/app/page.tsx` para **"SAD Futebol — Predição de Gols e Resultados"**, explicando a avaliação simultânea de gol e desfecho (`Vitória`, `Empate` ou `Derrota`) por ambos os modelos.
- Atualização completa dos contratos TypeScript em `src/types/sad.ts` para espelhar os DTOs reais do Spring Boot (`SimulacaoResponseDTO`, `TesteManualRequestDTO`, `PythonTesteManualResponse`, `PythonMetricasResponse`, `PythonMetricasModeloDTO`), incluindo `classePredicao` (nome exato serializado por `PythonPredictResponse.java`), `predicaoGol`, `predicaoResultado` e `matriz: number[][]`.
- Adição de helpers compartilhados em `src/lib/sad-ui.ts` para estilização e formatação semântica de `DERROTA`, `EMPATE`, `VITORIA` (e fallback defensivo `DESCONHECIDO`).
- Atualização do componente `src/components/MetricasModeloCard.tsx` para renderizar dinamicamente matrizes de confusão **2x2** (Gols) e **3x3** (Resultado: Derrota, Empate, Vitória) destacando a diagonal principal de acertos.
- Atualização das 4 abas do painel (`/painel`):
  - **Aba 1 (`SimuladorTab.tsx`):** exibição comparativa de Predição de Gol (`card-arvore-decisao`, `card-regressao-logistica`) e Predição de Resultado (`card-arvore-resultado`, `card-regressao-resultado`) com distribuição das 3 probabilidades (`Vitória %`, `Empate %`, `Derrota %`), além de `card-veredito-sad` integrando gol + resultado.
  - **Aba 2 (`TesteManualTab.tsx`):** coluna obrigatória `"Resultado Real"` (`data-testid="select-resultado-${index}"`), atualização dos 12 cenários padrão (`btn-carregar-12-cenarios`) com `resPartida` coerente com `marcouGolReal` (nunca `2` quando `marcouGolReal === 0`) e renderização de ambos os blocos de métricas (`predicaoGol` 2x2 e `predicaoResultado` 3x3).
  - **Aba 3 (`MetricasTab.tsx`):** exibição das métricas globais de Gols (2x2) e Resultado (3x3) com nota informativa sobre o comportamento da classe `Empate` na base histórica.
  - **Aba 4 (`HistoricoTab.tsx`):** leitura de `item.predicaoGol` e `item.predicaoResultado`, exibindo predição de gol e resultado (`DERROTA` / `EMPATE` / `VITORIA` + probabilidade principal) por modelo junto a `tendenciaOfensiva`.
- Preservação de todos os `data-testid` existentes e inclusão dos novos `data-testid` especificados.
- Validação final com `npx tsc --noEmit`, `npm run lint` e `npm run build` em `frontend/`.

### Out of Scope
- Qualquer alteração no backend Java Spring Boot (`backend/`), microserviço Python FastAPI (`ml/`) ou schema PostgreSQL.
- Execução ou criação de suíte Playwright E2E (os novos `data-testid` são preparados para compatibilidade E2E).
- Alteração de fluxos de autenticação ou controle de acesso.

## Proposed Solution

### Approach
1. **Alinhamento Estrito de Contratos (`src/types/sad.ts` e `src/lib/sad-ui.ts`):** Substituir os tipos planos anteriores pelos tipos aninhados `GrupoPredicaoGol`, `GrupoPredicaoResultado`, `GrupoMetricasModelos` e `matriz: number[][]`. Durante a inspeção do código Java (`PythonPredictResponse.java`), constatou-se que o backend serializa **`classePredicao`** (e não `classePredita` como rascunhado em `openspec/prompts/frontend-update.md`), além de `SimulacaoService.converterRotuloResultado` poder retornar `"DESCONHECIDO"` ou `null` em fallbacks de histórico. Portanto, `ModeloGolResultado` e `ModeloResultadoPartida` usarão `classePredicao` e o tipo de rótulo tratará com segurança valores esperados (`"DERROTA" | "EMPATE" | "VITORIA"`) e fallback.
2. **Identidade Visual e Comunicação (`layout.tsx`, `Navbar.tsx`, `page.tsx`):** Atualizar títulos, metadados, Hero Section, passos e cards dos modelos mantendo o tema claro Clean SaaS Analítico (`bg-slate-50`, `bg-white`, `border-slate-200`, acentos em esmeralda, âmbar e rose/ardósia).
3. **Matriz de Confusão Híbrida (`MetricasModeloCard.tsx`):** Manter o grid 2x2 (`VN`, `FP`, `FN`, `VP`) quando `matriz.length === 2` e renderizar um grid 3x3 estruturado com eixos **Real** (linhas) × **Previsto** (colunas) para **Derrota (0)**, **Empate (1)** e **Vitória (2)** quando `matriz.length === 3`, destacando a diagonal principal em esmeralda.
4. **Painel Analítico Multi-Frente (`SimuladorTab`, `TesteManualTab`, `MetricasTab`, `HistoricoTab`):** Organizar claramente os resultados de Gols e de Resultado da Partida em cada aba, preservando todas as validações client-side existentes e adicionando a validação de coerência/intervalo para `resPartida` (`0 | 1 | 2`).

### Impacted Files
| File | Change Type | Notes |
|------|-------------|-------|
| `frontend/src/types/sad.ts` | Modify | Contratos de predição dupla (`predicaoGol`, `predicaoResultado`), `classePredicao`, `resPartida` e `matriz: number[][]` |
| `frontend/src/lib/sad-ui.ts` | Create/Modify | Helpers visuais e formatadores compartilhados para resultados (`DERROTA`, `EMPATE`, `VITORIA`) |
| `frontend/src/app/layout.tsx` | Modify | Atualizar `metadata.title` e `metadata.description` para `"SAD Futebol — Predição de Gols e Resultados"` |
| `frontend/src/components/Navbar.tsx` | Modify | Atualizar marca na navbar para `"SAD Futebol — Predição de Gols e Resultados"` |
| `frontend/src/app/page.tsx` | Modify | Atualizar Hero, `PROCESS_STEPS` e cards explicativos dos modelos para predição dupla |
| `frontend/src/components/MetricasModeloCard.tsx` | Modify | Suportar matriz de confusão 2x2 (Gols) e 3x3 (Resultado) |
| `frontend/src/components/painel/SimuladorTab.tsx` | Modify | Exibir cards de Gol (`card-arvore-decisao`, `card-regressao-logistica`) e Resultado (`card-arvore-resultado`, `card-regressao-resultado`) com 3 probabilidades |
| `frontend/src/components/painel/TesteManualTab.tsx` | Modify | Adicionar coluna `"Resultado Real"` (`select-resultado-${index}`), atualizar 12 cenários padrão e exibir métricas 2x2 e 3x3 |
| `frontend/src/components/painel/MetricasTab.tsx` | Modify | Exibir seções de métricas Gols (2x2) e Resultado (3x3) com nota explicativa sobre `Empate` |
| `frontend/src/components/painel/HistoricoTab.tsx` | Modify | Ler `item.predicaoGol` e `item.predicaoResultado` na tabela de histórico |

### Data Model Changes (if applicable)
Sem alterações em banco de dados ou backend. Em `frontend/src/types/sad.ts`:
- Novos tipos: `ResultadoPartidaCodigo = 0 | 1 | 2`, `RotuloResultadoPartida = "DERROTA" | "EMPATE" | "VITORIA"`, `ModeloGolResultado`, `ModeloResultadoPartida`, `GrupoPredicaoGol`, `GrupoPredicaoResultado`, `GrupoMetricasModelos`.
- `SimulacaoResponse` passa a conter `predicaoGol: GrupoPredicaoGol` e `predicaoResultado: GrupoPredicaoResultado` (usando `classePredicao`).
- `PartidaTesteManualItem` recebe `resPartida: ResultadoPartidaCodigo`.
- `TesteManualResponse` e `MetricasGlobaisResponse` passam a expor `predicaoGol: GrupoMetricasModelos` e `predicaoResultado: GrupoMetricasModelos`.
- `MetricasModelo.matriz` passa para `number[][]` (2x2 ou 3x3).

## Acceptance Criteria

- [ ] **Given** o usuário acessa `/` ou `/painel` **When** a página é renderizada **Then** o título em `Navbar` e os metadados exibem `"SAD Futebol — Predição de Gols e Resultados"` e a homepage explica a predição simultânea de gol e resultado (`Vitória`, `Empate`, `Derrota`).
- [ ] **Given** o usuário está na aba `SimuladorTab` (`tab-simulador`) **When** envia uma simulação via `btn-simular` para `POST /api/simulacoes` **Then** `card-veredito-sad`, os cards de gol (`card-arvore-decisao`, `card-regressao-logistica`) e os cards de resultado (`card-arvore-resultado`, `card-regressao-resultado`) são exibidos com badge (`VITÓRIA`, `EMPATE`, `DERROTA`) e barras das 3 probabilidades lendo `classePredicao` corretamente.
- [ ] **Given** o usuário está na aba `TesteManualTab` (`tab-teste-manual`) **When** clica em `btn-carregar-12-cenarios` **Then** as 12 linhas incluem `resPartida` (`select-resultado-${index}`) distribuído de forma equilibrada entre `2`, `1` e `0` (nunca `2` quando `marcouGolReal === 0`), e ao clicar em `btn-executar-lote` exibe as métricas 2x2 de `predicaoGol` e 3x3 de `predicaoResultado` para ambos os modelos.
- [ ] **Given** o usuário está na aba `MetricasTab` (`tab-metricas`) **When** `GET /api/modelos/metricas` responde **Then** são exibidas as métricas de Predição de Gols (2x2) e Predição de Resultado (3x3) para Árvore de Decisão e Regressão Logística, além da nota informativa sobre a classe `Empate`.
- [ ] **Given** o usuário está na aba `HistoricoTab` (`tab-historico`) **When** `GET /api/simulacoes` responde **Then** cada linha (`historico-row-${id}`) exibe as predições de gol e de resultado (`DERROTA` / `EMPATE` / `VITORIA` + probabilidade principal) de ambos os modelos sem erros mesmo em fallback `"DESCONHECIDO"`.
- [ ] **Given** `MetricasModeloCard` recebe uma matriz **When** `matriz.length === 2` **Then** renderiza o grid 2x2 (`VN`, `FP`, `FN`, `VP`), e **When** `matriz.length === 3` **Then** renderiza o grid 3x3 (Real vs. Previsto para Derrota, Empate, Vitória) destacando a diagonal principal em esmeralda.
- [ ] **Given** todas as edições estão concluídas **When** executamos `npx tsc --noEmit`, `npm run lint` e `npm run build` em `frontend/` **Then** todos finalizam sem erros de tipagem, lint ou build.

## Defensive Security & Validation Considerations

### Input Validation
- `resPartida` na aba `TesteManualTab` é restringido a `0 | 1 | 2` via controle `<select>` fechado e validado antes do envio do lote; cenários padrão respeitam a invariante de domínio (`marcouGolReal === 0` implica `resPartida !== 2`).
- Mantidas todas as validações client-side numéricas (`chutes >= 0`, `passes >= 0`, `escanteios >= 0`, `posse` em `[0, 100]` convertida para `[0.0, 1.0]`, `local` em `"mandante" | "visitante"`, `marcouGolReal` em `0 | 1`).

### Secret Isolation
- Nenhuma credencial, chave ou URL sensível é adicionada ao código; `NEXT_PUBLIC_API_URL` permanece configurada via `.env.local` com fallback público local.

### Authorization & Authentication Impact
- N/A — esta mudança não expõe novos endpoints nem altera lógica de autenticação/autorização (o frontend consome os endpoints públicos já liberados em `CorsConfig.java`).

### Other Security Risks
- Prevenção de XSS preservada: nenhuma utilização de `dangerouslySetInnerHTML`; rótulos e recomendações retornados pela API são renderizados via JSX escapado e mapeamentos seguros de estilo (com fallback para `"DESCONHECIDO"` ou valores inesperados).

## Testing Strategy & Shift-Left Plan

### Happy Path Tests
| Test ID | Scenario | Test Type | Expected Result |
|---------|----------|-----------|-----------------|
| TP-01 | Simulação em `SimuladorTab` (`POST /api/simulacoes`) | Static + Build + UI contract | Renderiza `card-veredito-sad`, cards de gol e `card-arvore-resultado` / `card-regressao-resultado` com 3 probabilidades |
| TP-02 | Carregar 12 cenários e executar lote (`POST /api/simulacoes/test-manual`) | Static + Build + UI contract | `select-resultado-${idx}` populado coerentemente; resultados exibem matrizes 2x2 e 3x3 |
| TP-03 | Métricas globais (`GET /api/modelos/metricas`) e Histórico (`GET /api/simulacoes`) | Static + Build + UI contract | Ambas as frentes (Gols e Resultado) renderizadas com formatação `pt-BR` e nota sobre `Empate` |

### Edge Case & Failure Mode Tests
| Test ID | Scenario | Test Type | Expected Result |
|---------|----------|-----------|-----------------|
| TE-01 | `matriz` 2x2 vs 3x3 em `MetricasModeloCard` | Typecheck + Render logic | `matriz.length === 2` exibe grid 2x2; `matriz.length === 3` exibe grid 3x3 com diagonal destacada |
| TE-02 | Histórico com `rotulo` fallback (`"DESCONHECIDO"` / `null`) | Defensive UI mapping | Badge exibe fallback neutro sem lançar exceção em runtime |
| TE-03 | Validação de lote vazio ou valores inválidos em `TesteManualTab` | Client validation | Impede envio e exibe `erro-validacao-lote` |

### Test Commands
- **Typecheck:** `npx tsc --noEmit` (em `frontend/`)
- **Linter:** `npm run lint` (em `frontend/`)
- **Production Build:** `npm run build` (em `frontend/`)

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Divergência entre `classePredita` (citado no prompt) e `classePredicao` (retornado pelo Java `PythonPredictResponse.java`) | High | High | Padronizar os contratos em `src/types/sad.ts` e todos os componentes para **`classePredicao`**, alinhado ao JSON real do Spring Boot |
| `SimulacaoService.listarHistorico()` retornar `rotulo: "DESCONHECIDO"` ou `fatoresOfensivosIdentificados: []` | Med | Med | Tratar fallback seguro em `sad-ui.ts` e `HistoricoTab.tsx` sem assumir apenas 3 valores estritos |
| Quebra de testes E2E existentes por remoção de `data-testid` | Low | High | Preservar integralmente todos os `data-testid` da spec anterior e apenas adicionar os novos solicitados |

## Delta Spec Stubs

- `specs/sad-types-delta.md` — Atualização de `frontend/src/types/sad.ts` e helpers em `frontend/src/lib/sad-ui.ts`.
- `specs/branding-and-home-delta.md` — Atualização de `frontend/src/app/layout.tsx`, `frontend/src/components/Navbar.tsx` e `frontend/src/app/page.tsx`.
- `specs/metricas-modelo-card-delta.md` — Suporte 2x2 e 3x3 em `frontend/src/components/MetricasModeloCard.tsx`.
- `specs/simulador-tab-delta.md` — Atualização de `frontend/src/components/painel/SimuladorTab.tsx`.
- `specs/teste-manual-tab-delta.md` — Atualização de `frontend/src/components/painel/TesteManualTab.tsx`.
- `specs/metricas-tab-delta.md` — Atualização de `frontend/src/components/painel/MetricasTab.tsx`.
- `specs/historico-tab-delta.md` — Atualização de `frontend/src/components/painel/HistoricoTab.tsx`.

## References

- [frontend-update.md](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/openspec/prompts/frontend-update.md)
- [SimulacaoResponseDTO.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/dto/SimulacaoResponseDTO.java)
- [PythonPredictResponse.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/dto/PythonPredictResponse.java)
- [PythonTesteManualResponse.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/dto/PythonTesteManualResponse.java)
- [PythonMetricasResponse.java](file:///d:/Desktop/Lucal/Codes/Projects/Web/logistic-regression-decision-tree/backend/src/main/java/com/example/backend/dto/PythonMetricasResponse.java)
