# Delta Spec: `MetricasModeloCard`

> **Change ID:** `update-sad-frontend-dual-prediction`
> **File:** `frontend/src/components/MetricasModeloCard.tsx`
> **Change Type:** Modify

## Changes Description
- Manter formatação `xx,x%` para Acurácia, Precisão, Recall e F1-Score (`f1_score`).
- Renderizar grid **2x2** (`[[VN, FP], [FN, VP]]`) quando `metricas.matriz.length === 2`.
- Renderizar grid **3x3** com rótulos explícitos de **Real** (linhas) × **Previsto** (colunas) para **Derrota (0)**, **Empate (1)** e **Vitória (2)** quando `metricas.matriz.length === 3`, destacando a diagonal principal (`[0][0]`, `[1][1]`, `[2][2]`) em esmeralda como acertos por classe e as demais células como erros de classificação.
