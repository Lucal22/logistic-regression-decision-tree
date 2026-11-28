Atue como um Engenheiro Frontend Sênior especialista em Next.js (App Router), TypeScript e Tailwind CSS.
O frontend atual (implementado conforme a spec `implement-sad-frontend` em `frontend/src/`) está funcionando para **Predição de Gols**, mas evoluímos o backend Java Spring Boot (`http://localhost:8080/api`) e o microserviço Python FastAPI para prever **simultaneamente duas frentes**:
1. **Predição de Gols (Binária):** `0` (Não Marca Gol) vs. `1` (Marca Gol).
2. **Predição de Resultado da Partida (Multiclasse):** `0` (`DERROTA`), `1` (`EMPATE`), `2` (`VITORIA`).

Atualize todo o projeto em `frontend/src/` para contemplar ambos os modelos e os novos contratos da API, mantendo a identidade visual **Clean SaaS Analítico (tema claro)**, todos os `data-testid` existentes e adicionando novos `data-testid` para os elementos de resultado.

---

### 1. Alterações de Títulos, Textos e Identidade (Geral, Navbar e Homepage)
- **Navbar (`src/components/Navbar.tsx`) e Metadata (`src/app/layout.tsx`):**
  - Atualize o título principal e subtítulos de *"Predição de Gols"* para **"SAD Futebol — Predição de Gols e Resultados"**.
- **Homepage (`src/app/page.tsx`):**
  - Atualize a Hero Section, o Fluxo em 3 Passos e os Cards dos Modelos para explicar que a **Árvore de Decisão** e a **Regressão Logística** avaliam **tanto a probabilidade de marcar gol quanto o desfecho da partida (Vitória, Empate ou Derrota)** a partir das 5 estatísticas (`chutes`, `posseDeBola`, `passes`, `escanteios`, `local`).

---

### 2. Novos Contratos TypeScript (`src/types/sad.ts`) e Cliente HTTP (`src/services/api.ts`)

Atualize `src/types/sad.ts` para espelhar exatamente os novos DTOs do backend Spring Boot:

1. **Tipos de Predição (`POST /api/simulacoes` e `GET /api/simulacoes`):**
   - `ResultadoPartidaCodigo = 0 | 1 | 2` (`0` = Derrota, `1` = Empate, `2` = Vitória)
   - `RotuloResultadoPartida = "DERROTA" | "EMPATE" | "VITORIA"`
   - ```ts
     export interface ModeloGolResultado {
       modelo: string;
       classePredita: number; // 0 ou 1
       probabilidadeGol: number; // 0.0 a 1.0
     }

     export interface ModeloResultadoPartida {
       modelo: string;
       classePredita: ResultadoPartidaCodigo; // 0, 1 ou 2
       rotulo: RotuloResultadoPartida;
       probabilidadeDerrota: number; // 0.0 a 1.0
       probabilidadeEmpate: number; // 0.0 a 1.0
       probabilidadeVitoria: number; // 0.0 a 1.0
     }

     export interface GrupoPredicaoGol {
       arvoreDecisao: ModeloGolResultado;
       regressaoLogistica: ModeloGolResultado;
     }

     export interface GrupoPredicaoResultado {
       arvoreDecisao: ModeloResultadoPartida;
       regressaoLogistica: ModeloResultadoPartida;
     }

     export interface SimulacaoResponse {
       id: number;
       dataHoraSimulacao: string;
       predicaoGol: GrupoPredicaoGol;
       predicaoResultado: GrupoPredicaoResultado;
       tendenciaOfensiva: TendenciaOfensiva;
       recomendacaoTatica: string;
       fatoresOfensivosIdentificados: string[];
     }
     ```
   *(Obs.: Verifique se o backend retorna `predicaoGol` e `predicaoResultado` aninhados exatamente nesse formato no `SimulacaoResponseDTO`).*

2. **Teste Manual em Lote (`POST /api/simulacoes/test-manual`):**
   - **Request (`PartidaTesteManualItem`):**
     ```ts
     export interface PartidaTesteManualItem extends PartidaRequest {
       marcouGolReal: 0 | 1;
       resPartida: ResultadoPartidaCodigo; // 0 = Derrota, 1 = Empate, 2 = Vitória
     }
     ```
   - **Response (`TesteManualResponse`):**
     ```ts
     export interface GrupoMetricasModelos {
       arvoreDecisao: MetricasModelo;
       regressaoLogistica: MetricasModelo;
     }

     export interface TesteManualResponse {
       totalPartidas: number;
       predicaoGol: GrupoMetricasModelos;
       predicaoResultado: GrupoMetricasModelos;
     }
     ```

3. **Métricas Globais (`GET /api/modelos/metricas`):**
   - **Response (`MetricasGlobaisResponse`):**
     ```ts
     export interface MetricasGlobaisResponse {
       predicaoGol: GrupoMetricasModelos;
       predicaoResultado: GrupoMetricasModelos;
     }
     ```
   - Em `MetricasModelo`, altere `matriz` para `number[][]` (pois será **2x2** para Gols `[[VN, FP], [FN, VP]]` e **3x3** para Resultados `[[0, 1, 2], [0, 1, 2], [0, 1, 2]]`).

---

### 3. Atualização das 4 Abas do Painel (`/painel`) e Componentes

#### A. Aba 1 — Simulador de Partida (`SimuladorTab.tsx`)
- O formulário continua enviando os mesmos 5 campos (`chutes`, `posseDeBola` convertido de `0–100%` para `0.0–1.0`, `passes`, `escanteios`, `local`).
- Na **Coluna Direita (Resultados)**, além do `card-veredito-sad` (que agora também reflete o cruzamento de gol + resultado), organize a exibição comparativa em duas seções claras (ou abas/blocos empilhados):
  1. **Predição de Gol (Árvore de Decisão vs. Regressão Logística):** Mantém `data-testid="card-arvore-decisao"` e `data-testid="card-regressao-logistica"` exibindo `MARCA GOL` / `NÃO MARCA GOL` e a barra de `probabilidadeGol`.
  2. **Predição de Resultado da Partida (Árvore de Decisão vs. Regressão Logística):** Crie `data-testid="card-arvore-resultado"` e `data-testid="card-regressao-resultado"`, exibindo:
     - Badge principal com o `rotulo` (`VITÓRIA` em esmeralda, `EMPATE` em âmbar, `DERROTA` em rose/ardósia).
     - Distribuição visual das **3 probabilidades** (`Vitória %`, `Empate %` e `Derrota %`) com barras proporcionais.

#### B. Aba 2 — Teste Manual em Lote (`TesteManualTab.tsx`)
- **Nova Coluna Obrigatória na Tabela Editável:**
  - Adicione a coluna **"Resultado Real"** ao lado de *"Marcou Gol?"*, usando um controle de seleção fechado (`<select>` ou botões compactos) com `data-testid={`select-resultado-${index}`}` onde o usuário escolhe obrigatoriamente entre:
    - `2` — **Vitória**
    - `1` — **Empate**
    - `0` — **Derrota**
- **Atualizar "Carregar 12 Cenários Padrão" (`btn-carregar-12-cenarios`):**
  - Atualize os 12 cenários pré-configurados para incluírem `resPartida` coerente com `marcouGolReal` e com as estatísticas da partida (distribuindo equilibradamente Vitória `2`, Empate `1` e Derrota `0`, lembrando que se `marcouGolReal === 0` o resultado nunca pode ser Vitória `2`).
- **Exibição dos Resultados do Lote:**
  - Exiba tanto os resultados de **Predição de Gols** (matriz 2x2) quanto os resultados de **Predição de Resultado** (matriz 3x3) para ambos os algoritmos usando o `MetricasModeloCard`.

#### C. Aba 3 — Métricas dos Dados Coletados (`MetricasTab.tsx`)
- Consuma `GET /api/modelos/metricas` e apresente duas seções bem organizadas (ou seletor de visualização entre *Modelo de Gols* e *Modelo de Resultados*, ou ambas as seções visíveis):
  1. **Métricas — Predição de Gols (Binário)** (Árvore vs. Regressão).
  2. **Métricas — Predição de Resultado: Vitória / Empate / Derrota (Multiclasse)** (Árvore vs. Regressão), incluindo uma nota informativa explicando o comportamento da classe Empate na base histórica.

#### D. Aba 4 — Histórico de Simulações (`HistoricoTab.tsx`)
- Atualize a tabela de histórico (`GET /api/simulacoes`) para ler de `item.predicaoGol` e `item.predicaoResultado`, adicionando colunas ou sub-linhas mostrando também o resultado previsto por cada modelo (`DERROTA` / `EMPATE` / `VITORIA` + probabilidade principal) ao lado da predição de gol e da `tendenciaOfensiva`.

#### E. Componente Compartilhado `MetricasModeloCard.tsx`
- Adapte o `MetricasModeloCard` para suportar **ambas as dimensões de Matriz de Confusão**:
  - **Se `matriz.length === 2` (Gols — 2x2):** Mantém o grid atual de 4 células com **Verdadeiro Negativo (VN)**, **Falso Positivo (FP)**, **Falso Negativo (FN)** e **Verdadeiro Positivo (VP)**.
  - **Se `matriz.length === 3` (Resultado — 3x3):** Renderiza um grid visual **3x3** com eixos claros (**Real** nas linhas vs. **Previsto** nas colunas para **Derrota (0)**, **Empate (1)** e **Vitória (2)**), destacando a diagonal principal (`matriz[0][0]`, `matriz[1][1]`, `matriz[2][2]`) como **Acertos por Classe** em verde esmeralda e as células fora da diagonal como erros de classificação.

---

Valide ao final com `npx tsc --noEmit`, `npm run lint` e `npm run build` dentro de `frontend/` garantindo que não há nenhum erro de tipagem ou build.