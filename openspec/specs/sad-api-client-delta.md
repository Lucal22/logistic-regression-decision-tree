# Delta Spec: SAD API Types & HTTP Client

> **Change ID:** `implement-sad-frontend`
> **File:** `frontend/src/types/sad.ts`, `frontend/src/services/api.ts`
> **Change Type:** Create

## Changes Description
- `frontend/src/types/sad.ts`: Define TypeScript types matching Spring Boot DTOs:
  - `LocalPartida`, `TendenciaOfensiva`
  - `PartidaRequest`, `ModeloPredicao`, `SimulacaoResponse`
  - `PartidaTesteManualItem`, `TesteManualRequest`, `TesteManualResponse`
  - `MetricasModelo` (using `f1_score` and `matriz: [[number, number], [number, number]]`), `MetricasGlobaisResponse`
  - `SadApiError` / `ApiErrorPayload`
- `frontend/src/services/api.ts`: Export typed functions `simularPartida`, `listarSimulacoes`, `executarTesteManual`, `buscarMetricasGlobais` targeting `${NEXT_PUBLIC_API_URL}`, throwing structured `SadApiError` for `400` (`erro`/`detalhes`), `503` (`mensagem`), Spring fallback errors, and network failures.
