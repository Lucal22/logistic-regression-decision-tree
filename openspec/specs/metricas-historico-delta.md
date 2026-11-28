# Delta Spec: `MetricasTab` & `HistoricoTab`

> **Change ID:** `update-sad-frontend-dual-prediction`
> **Files:** `frontend/src/components/painel/MetricasTab.tsx`, `frontend/src/components/painel/HistoricoTab.tsx`
> **Change Type:** Modify

## Changes Description
- **`MetricasTab.tsx`:** Consumir `predicaoGol` e `predicaoResultado` de `GET /api/modelos/metricas`, exibindo as duas seções (Gols 2x2 com `card-global-regressao-logistica` / `card-global-arvore-decisao` e Resultado 3x3 com `card-global-regressao-resultado` / `card-global-arvore-resultado`), incluindo nota informativa explicando o comportamento da classe `Empate` na base histórica.
- **`HistoricoTab.tsx`:** Ler `item.predicaoGol` e `item.predicaoResultado` de `GET /api/simulacoes`, exibindo por modelo a predição de gol e a predição de resultado (`DERROTA` / `EMPATE` / `VITORIA` + probabilidade principal, com fallback seguro) ao lado de `tendenciaOfensiva` e `recomendacaoTatica`, preservando `historico-row-${item.id}`.
