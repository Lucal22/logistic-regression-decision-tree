# Delta Spec: Homepage & Match Simulator

> **Change ID:** `implement-sad-frontend`
> **File:** `frontend/src/app/page.tsx`, `frontend/src/app/painel/page.tsx`, `frontend/src/components/painel/PainelClient.tsx`, `frontend/src/components/painel/SimuladorTab.tsx`
> **Change Type:** Create

## Changes Description
- `src/app/page.tsx`: Objective landing page with Hero (`btn-acessar-painel`, `btn-ver-metricas-home`), 3-step horizontal flow, model cards (Regressão Logística & Árvore de Decisão), and architecture summary.
- `src/app/painel/page.tsx` & `PainelClient.tsx`: 4-tab SAD workspace synced with `?tab=simulador|teste-manual|metricas|historico` wrapped in `<Suspense>`.
- `SimuladorTab.tsx`: 2-column layout with 3 quick presets, validated numeric inputs (`input-chutes`, `input-posse` synced slider + number `0–100` converted to `0.0–1.0`, `input-passes`, `input-escanteios`), segmented control (`btn-local-mandante`, `btn-local-visitante`), submit (`btn-simular`), empty state, `card-veredito-sad`, `card-arvore-decisao`, and `card-regressao-logistica`.
