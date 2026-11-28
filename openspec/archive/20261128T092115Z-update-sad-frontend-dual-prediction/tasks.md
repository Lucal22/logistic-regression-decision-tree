# Tasks: Update SAD Futebol Frontend for Dual Prediction

> **Change ID:** `update-sad-frontend-dual-prediction`
> **Linked Proposal:** [proposal.md](./proposal.md)
> **Status:** complete
>
> All tasks must be `[x]` before this change can be archived via `sdd-spec-archive`.

---

## Implementation Tasks

- [x] Atualizar `frontend/src/types/sad.ts` com os novos contratos de predição dupla (`ResultadoPartidaCodigo`, `RotuloResultadoPartida`, `ModeloGolResultado`, `ModeloResultadoPartida`, `GrupoPredicaoGol`, `GrupoPredicaoResultado`, `GrupoMetricasModelos`, `SimulacaoResponse`, `PartidaTesteManualItem`, `TesteManualResponse`, `MetricasGlobaisResponse`, `MetricasModelo.matriz: number[][]`) usando `classePredicao` alinhado ao DTO Java
- [x] Atualizar/criar helpers em `frontend/src/lib/sad-ui.ts` para badges, cores e formatação de `DERROTA`, `EMPATE`, `VITORIA` (com fallback seguro)
- [x] Atualizar identidade e textos para **"SAD Futebol — Predição de Gols e Resultados"** em `frontend/src/app/layout.tsx`, `frontend/src/components/Navbar.tsx` e `frontend/src/app/page.tsx` (Hero, fluxo em 3 passos e cards dos modelos)
- [x] Adaptar `frontend/src/components/MetricasModeloCard.tsx` para suportar Matriz de Confusão **2x2** (`[[VN, FP], [FN, VP]]`) e **3x3** (Real × Previsto para Derrota, Empate e Vitória com diagonal principal em esmeralda)
- [x] Atualizar `frontend/src/components/painel/SimuladorTab.tsx` para exibir predição de gol (`card-arvore-decisao`, `card-regressao-logistica`), predição de resultado (`card-arvore-resultado`, `card-regressao-resultado` com 3 probabilidades) e `card-veredito-sad` integrado
- [x] Atualizar `frontend/src/components/painel/TesteManualTab.tsx` com a coluna `"Resultado Real"` (`select-resultado-${index}`), 12 cenários padrão coerentes (`marcouGolReal` × `resPartida`) e renderização das métricas 2x2 (`predicaoGol`) e 3x3 (`predicaoResultado`)
- [x] Atualizar `frontend/src/components/painel/MetricasTab.tsx` para consumir `predicaoGol` e `predicaoResultado` de `GET /api/modelos/metricas` e incluir nota informativa sobre a classe `Empate`
- [x] Atualizar `frontend/src/components/painel/HistoricoTab.tsx` para ler `item.predicaoGol` e `item.predicaoResultado` exibindo predição de gol e resultado por modelo junto a `tendenciaOfensiva`

## Security Validation Tasks

- [x] Verificar validação client-side de `resPartida` (`0 | 1 | 2` via controle fechado) e coerência nos cenários pré-configurados sem alterar proteções contra XSS ou exposição de credenciais

## Shift-Left Test Suite Tasks

- [x] Validar preservação de todos os `data-testid` existentes e presença dos novos (`card-arvore-resultado`, `card-regressao-resultado`, `select-resultado-${index}`)
- [x] Executar `npx tsc --noEmit`, `npm run lint` e `npm run build` em `frontend/` e confirmar saída com código `0`

## Documentation Tasks

- [x] Confirmar que `proposal.md`, `tasks.md` e `specs/*-delta.md` refletem exatamente a implementação final

## Review Gate

- [x] All implementation tasks complete
- [x] All security validation tasks complete
- [x] All tests and build checks passing (`npx tsc --noEmit`, `npm run lint`, `npm run build`)
- [x] Proposal acceptance criteria verified
- [x] Ready for `sdd-spec-archive`
