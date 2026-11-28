# Delta Spec: `sad-types` & `sad-ui`

> **Change ID:** `update-sad-frontend-dual-prediction`
> **Files:** `frontend/src/types/sad.ts`, `frontend/src/lib/sad-ui.ts`
> **Change Type:** Modify

## Changes Description
- Definir `ResultadoPartidaCodigo = 0 | 1 | 2` e `RotuloResultadoPartida = "DERROTA" | "EMPATE" | "VITORIA"`.
- Definir `ModeloGolResultado` (`modelo`, `classePredicao: number`, `probabilidadeGol: number`) e `ModeloResultadoPartida` (`modelo`, `classePredicao: ResultadoPartidaCodigo`, `rotulo: RotuloResultadoPartida | string`, `probabilidadeDerrota`, `probabilidadeEmpate`, `probabilidadeVitoria`).
- Estruturar `SimulacaoResponse` com `predicaoGol: GrupoPredicaoGol` e `predicaoResultado: GrupoPredicaoResultado`.
- Adicionar `resPartida: ResultadoPartidaCodigo` em `PartidaTesteManualItem`.
- Atualizar `MetricasModelo.matriz` para `number[][]` e atualizar `TesteManualResponse` e `MetricasGlobaisResponse` com `predicaoGol` e `predicaoResultado` (`GrupoMetricasModelos`).
- Adicionar helpers visuais em `sad-ui.ts` para renderizar `VITORIA` (esmeralda), `EMPATE` (âmbar), `DERROTA` (rose/ardósia) e fallback neutro.
