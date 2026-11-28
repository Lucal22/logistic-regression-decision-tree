# Delta Spec: `TesteManualTab`

> **Change ID:** `update-sad-frontend-dual-prediction`
> **File:** `frontend/src/components/painel/TesteManualTab.tsx`
> **Change Type:** Modify

## Changes Description
- Adicionar coluna **"Resultado Real"** ao lado de *"Marcou Gol?"* com `<select data-testid={`select-resultado-${index}`}>` com opções `2` (**Vitória**), `1` (**Empate**) e `0` (**Derrota**).
- Atualizar os 12 cenários pré-configurados (`btn-carregar-12-cenarios`) com `resPartida` coerente com `marcouGolReal` e estatísticas (equilibrado entre `2`, `1` e `0`; nunca `2` quando `marcouGolReal === 0`).
- Enviar `resPartida` em cada `PartidaTesteManualItem`.
- Renderizar os resultados em lote para **Predição de Gols** (matriz 2x2, preservando `card-lote-arvore-decisao` e `card-lote-regressao-logistica`) e **Predição de Resultado** (matriz 3x3, com `card-lote-arvore-resultado` e `card-lote-regressao-resultado`).
