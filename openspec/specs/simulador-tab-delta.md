# Delta Spec: `SimuladorTab`

> **Change ID:** `update-sad-frontend-dual-prediction`
> **File:** `frontend/src/components/painel/SimuladorTab.tsx`
> **Change Type:** Modify

## Changes Description
- Manter envio dos mesmos 5 campos (`chutes`, `posseDeBola` `0.0–1.0`, `passes`, `escanteios`, `local`) e todos os `data-testid` do formulário e presets.
- Atualizar `card-veredito-sad` para refletir o cruzamento de gol + resultado da partida e indicar divergências entre modelos em qualquer frente.
- Seção **Predição de Gol**: mantém `card-arvore-decisao` e `card-regressao-logistica` com `MARCA GOL` / `NÃO MARCA GOL` e barra de `probabilidadeGol`.
- Seção **Predição de Resultado da Partida**: adiciona `card-arvore-resultado` e `card-regressao-resultado` exibindo badge principal (`VITÓRIA` em esmeralda, `EMPATE` em âmbar, `DERROTA` em rose/ardósia) e 3 barras proporcionais (`probabilidadeVitoria`, `probabilidadeEmpate`, `probabilidadeDerrota`).
