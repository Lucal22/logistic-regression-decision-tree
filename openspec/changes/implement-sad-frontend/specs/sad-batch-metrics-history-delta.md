# Delta Spec: Batch Evaluation, Global Metrics & History

> **Change ID:** `implement-sad-frontend`
> **File:** `frontend/src/components/MetricasModeloCard.tsx`, `frontend/src/components/painel/ApiErrorAlert.tsx`, `frontend/src/components/painel/TesteManualTab.tsx`, `frontend/src/components/painel/MetricasTab.tsx`, `frontend/src/components/painel/HistoricoTab.tsx`
> **Change Type:** Create

## Changes Description
- `MetricasModeloCard.tsx`: Shared model evaluation card rendering Acurácia, Precisão, Recall, F1-Score (`xx,x%`) and 2x2 Confusion Matrix `[[VN, FP], [FN, VP]]` with exact labels.
- `TesteManualTab.tsx`: Editable batch table (`btn-adicionar-partida`, `btn-carregar-12-cenarios` with 6 goal / 6 no-goal balanced scenarios, `btn-executar-lote`) displaying total matches and model `MetricasModeloCard`s.
- `MetricasTab.tsx`: Fetches `GET /api/modelos/metricas` on tab open and renders `MetricasModeloCard` for both models.
- `HistoricoTab.tsx`: Fetches `GET /api/simulacoes` on tab open and via `btn-atualizar-historico`, displaying formatted `pt-BR` table with ID, timestamp, predictions + `%`, `tendenciaOfensiva` badge, and `recomendacaoTatica`.
