Atue como um Engenheiro Frontend Sênior especialista em Next.js (App Router), TypeScript e Tailwind CSS.
Preciso que você implemente o frontend completo do meu **Sistema de Apoio à Decisão (SAD) para Predição de Gols no Futebol**, conectando-o à minha API REST em Java Spring Boot que já está rodando em `http://localhost:8080/api`.

O projeto Next.js (com TypeScript, Tailwind CSS e App Router) já está criado na pasta atual. Instale `lucide-react` caso ainda não esteja instalado e implemente toda a aplicação seguindo rigorosamente as especificações abaixo:

---

### 1. Identidade Visual e Configuração Base
- **Estilo:** Clean SaaS Analítico (tema claro). Fundo principal em `bg-slate-50`, cards brancos (`bg-white`) com bordas suaves (`border-slate-200`) e tipografia escura de alto contraste (`text-slate-900` / `text-slate-600`).
- **Cores Semânticas (apenas para vereditos e resultados):**
  - Verde Esmeralda (`emerald`): Marca Gol (1) / `ALTA_EFICIENCIA` / `TENDENCIA_POSITIVA` / Acertos (VP e VN).
  - Âmbar (`amber`): Divergência entre modelos / `DESEMPENHO_INCONSISTENTE`.
  - Ardósia/Vermelho (`slate`/`rose`): Não Marca Gol (0) / `BAIXA_EFETIVIDADE` / Erros (FP e FN).
- **Variável de Ambiente:** Configure `.env.local` com `NEXT_PUBLIC_API_URL=http://localhost:8080/api`.
- **Acessibilidade e Testes E2E (Playwright):** Todos os inputs, botões de ação, abas e cards de resultado devem possuir atributos `data-testid` claros e descritivos.

---

### 2. Contratos de API (Backend Java Spring Boot)

Crie as tipagens em `src/types/sad.ts` e o cliente HTTP em `src/services/api.ts` respeitando exatamente estes payloads:

1. **`POST /api/simulacoes`** (Simular 1 partida)
   - **Request:**
     ```json
     {
       "chutes": 16,
       "posseDeBola": 0.62,
       "passes": 490,
       "escanteios": 8,
       "local": "mandante"
     }
     ```
     *(Nota: `local` aceita apenas `"mandante"` ou `"visitante"`; `posseDeBola` deve ser enviada como decimal entre `0.0` e `1.0`).*
   - **Response (`201 Created`):**
     ```json
     {
       "id": 1,
       "dataHoraSimulacao": "2026-11-25T01:30:00",
       "arvoreDecisao": { "modelo": "ARVORE DE DECISAO", "classePredita": 1, "probabilidadeGol": 0.8125 },
       "regressaoLogistica": { "modelo": "REGRESSÃO LOGISTICA", "classePredita": 1, "probabilidadeGol": 0.7840 },
       "tendenciaOfensiva": "ALTA_EFICIENCIA",
       "recomendacaoTatica": "Texto da recomendação...",
       "fatoresOfensivosIdentificados": ["Fator 1", "Fator 2"]
     }
     ```
     *(Valores possíveis de `tendenciaOfensiva`: `"ALTA_EFICIENCIA"`, `"TENDENCIA_POSITIVA"`, `"DESEMPENHO_INCONSISTENTE"`, `"BAIXA_EFETIVIDADE"`).*

2. **`GET /api/simulacoes`** (Histórico salvo no PostgreSQL)
   - **Response (`200 OK`):** Array de objetos no mesmo formato de resposta do `POST /api/simulacoes`.

3. **`POST /api/simulacoes/test-manual`** (Avaliação em lote com gabarito)
   - **Request:**
     ```json
     {
       "partidas": [
         { "chutes": 19, "posseDeBola": 0.66, "passes": 540, "escanteios": 9, "local": "mandante", "marcouGolReal": 1 }
       ]
     }
     ```
   - **Response (`200 OK`):**
     ```json
     {
       "totalPartidas": 12,
       "arvoreDecisao": { "acuracia": 0.8333, "precisao": 0.8333, "recall": 0.8333, "f1_score": 0.8333, "matriz": [[5, 1], [1, 5]] },
       "regressaoLogistica": { "acuracia": 0.9167, "precisao": 0.8571, "recall": 1.0, "f1_score": 0.9231, "matriz": [[5, 1], [0, 6]] }
     }
     ```

4. **`GET /api/modelos/metricas`** (Métricas globais dos dados coletados)
   - **Response (`200 OK`):**
     ```json
     {
       "arvoreDecisao": { "acuracia": 0.681, "precisao": 0.69, "recall": 0.85, "f1_score": 0.76, "matriz": [[120, 260], [128, 708]] },
       "regressaoLogistica": { "acuracia": 0.697, "precisao": 0.70, "recall": 0.943, "f1_score": 0.80, "matriz": [[80, 300], [48, 788]] }
     }
     ```

5. **Tratamento de Erros HTTP:** Capture respostas de erro (`400 Bad Request` com `erro`/`detalhes` e `503 Service Unavailable` com `mensagem`) e exiba alertas visuais claros na UI.

---

### 3. Estrutura de Rotas e Telas

#### A. Barra de Navegação Global (`Navbar`)
- Presente no `layout.tsx`, com o título/ícone do projeto (**SAD Futebol — Predição de Gols**) e links para navegar entre **Visão Geral (`/`)** e **Painel SAD (`/painel`)**.

#### B. Homepage (`/` — `src/app/page.tsx`)
Página de apresentação objetiva e sem rolagem excessiva contendo:
1. **Hero Section:** Título principal, subtítulo explicando o cruzamento de estatísticas de jogo (chutes, posse de bola, passes, escanteios e mando de campo) com **Árvore de Decisão** e **Regressão Logística**, e dois botões de CTA:
   - Primário (`data-testid="btn-acessar-painel"`): *"Acessar Painel SAD"* $\rightarrow$ navega para `/painel`.
   - Secundário (`data-testid="btn-ver-metricas-home"`): *"Ver Desempenho dos Modelos"* $\rightarrow$ navega para `/painel?tab=metricas`.
2. **Fluxo em 3 Passos (Cards Horizontais):**
   - *1. Entrada Estatística* $\rightarrow$ *2. Inferência Comparativa (ML)* $\rightarrow$ *3. Consolidação Tática (SAD)*.
3. **Cards Explicativos dos Modelos:**
   - **Regressão Logística** (ponderação linear de estatísticas normalizadas e alta sensibilidade/recall).
   - **Árvore de Decisão** (regras táticas interpretáveis baseadas em limiares ofensivos).
4. **Arquitetura e Qualidade:** Resumo técnico da stack (Next.js + Java Spring Boot + PostgreSQL + Python FastAPI `scikit-learn`).

#### C. Painel SAD (`/painel` — `src/app/painel/page.tsx`)
Gerencia 4 abas internas (suportando query param `?tab=simulador|teste-manual|metricas|historico` para abertura direta):

##### Aba 1: Simulador de Partida (`data-testid="tab-simulador"`)
Layout em 2 colunas (Esquerda: Formulário | Direita: Resultados):
- **Coluna Esquerda (Formulário):**
  - **Botões de Preenchimento Rápido (Presets):**
    - *"Pressão Mandante"* (`chutes: 18, posse: 65%, passes: 520, escanteios: 9, local: "mandante"`)
    - *"Contra-ataque Visitante"* (`chutes: 15, posse: 38%, passes: 310, escanteios: 6, local: "visitante"`)
    - *"Retranca"* (`chutes: 3, posse: 28%, passes: 220, escanteios: 1, local: "visitante"`)
  - **Campos de Entrada:**
    - `Chutes` (input numérico `>= 0`, `data-testid="input-chutes"`).
    - `Posse de Bola (%)`: **Slider (`0` a `100`) sincronizado com input numérico (`0` a `100`)** (`data-testid="input-posse"`). Antes de enviar à API, divida por `100` (`0.0` a `1.0`). Valide visualmente se estiver fora de `0–100` ou negativo.
    - `Passes` (input numérico `>= 0`, `data-testid="input-passes"`).
    - `Escanteios` (input numérico `>= 0`, `data-testid="input-escanteios"`).
    - `Local da Partida`: **Segmented Control** com dois botões grandes lado a lado: **Mandante (Casa)** (`data-testid="btn-local-mandante"`) e **Visitante (Fora)** (`data-testid="btn-local-visitante"`).
  - Botão de envio (`data-testid="btn-simular"`): *"Simular Partida"* com estado de loading.
- **Coluna Direita (Veredito SAD + Comparativo Lado a Lado):**
  - Enquanto não houver simulação executada, exibir um estado vazio orientativo.
  - Após simular:
    - **Card de Veredito Consolidado (`data-testid="card-veredito-sad"`):** Badge colorido conforme `tendenciaOfensiva`, texto de `recomendacaoTatica` e tags/badges com `fatoresOfensivosIdentificados`.
    - **Dois Cards Lado a Lado:** **Árvore de Decisão** (`data-testid="card-arvore-decisao"`) e **Regressão Logística** (`data-testid="card-regressao-logistica"`), cada um exibindo o veredito (`MARCA GOL` para `1` ou `NÃO MARCA GOL` para `0`) e barra de progresso percentual de `probabilidadeGol`.

##### Aba 2: Teste Manual em Lote (`data-testid="tab-teste-manual"`)
- **Tabela Interativa Editável (sem opção de colar JSON):**
  - Cada linha contém inputs compactos para `Chutes`, `Posse (%)` (convertida para decimal `0.0–1.0` no envio), `Passes`, `Escanteios`, seletor `Mandante/Visitante`, seletor de gabarito `Marcou Gol?` (`Sim (1)` / `Não (0)`) e botão para remover a linha.
  - Botão **"+ Adicionar Partida"** (`data-testid="btn-adicionar-partida"`).
  - Botão **"Carregar 12 Cenários Padrão"** (`data-testid="btn-carregar-12-cenarios"`): popula a tabela com 12 partidas balanceadas (6 com `marcouGolReal: 1` e 6 com `marcouGolReal: 0`, variando cenários ofensivos, defensivos, mandante e visitante) para revisão antes do envio.
  - Botão **"Executar Avaliação do Lote"** (`data-testid="btn-executar-lote"`): dispara `POST /api/simulacoes/test-manual`.
- **Exibição dos Resultados do Lote:** Renderiza abaixo da tabela o total de partidas avaliadas e os cards de métricas + Matriz de Confusão de ambos os modelos usando o componente compartilhado descrito na seção 4.

##### Aba 3: Métricas dos Dados Coletados (`data-testid="tab-metricas"`)
- Ao abrir a aba, busca `GET /api/modelos/metricas`.
- Exibe o comparativo técnico da base histórica oficial entre **Regressão Logística** e **Árvore de Decisão** utilizando o componente compartilhado de métricas e Matriz de Confusão (seção 4).

##### Aba 4: Histórico de Simulações (`data-testid="tab-historico"`)
- Ao abrir a aba, busca `GET /api/simulacoes` e oferece um botão **"Atualizar Histórico"** (`data-testid="btn-atualizar-historico"`).
- Renderiza uma tabela limpa listando ID, Data/Hora formatada (`pt-BR`), predição da Árvore de Decisão (`classePredita` + `%`), predição da Regressão Logística (`classePredita` + `%`), badge de `tendenciaOfensiva` e `recomendacaoTatica`.

---

### 4. Componente Compartilhado de Métricas e Matriz de Confusão (`MetricasModeloCard.tsx`)
Utilize este mesmo componente tanto na **Aba 2 (Teste Manual)** quanto na **Aba 3 (Dados Coletados)** para cada modelo:
- Exibe os 4 indicadores formatados em porcentagem (`xx,x%`): **Acurácia**, **Precisão**, **Recall** e **F1-Score**.
- Exibe a **Matriz de Confusão** (mapeando `matriz`: `[[VN, FP], [FN, VP]]`) em um grid visual 2x2 com os nomes exatos do trabalho:
  - `matriz[0][0]`: **Verdadeiro Negativo (VN)** — *Real: Não Gol | Previsto: Não Gol*
  - `matriz[0][1]`: **Falso Positivo (FP)** — *Real: Não Gol | Previsto: Gol*
  - `matriz[1][0]`: **Falso Negativo (FN)** — *Real: Gol | Previsto: Não Gol*
  - `matriz[1][1]`: **Verdadeiro Positivo (VP)** — *Real: Gol | Previsto: Gol*

---

Implemente todos os arquivos de forma limpa, modular e sem erros de lint/TypeScript, garantindo que o build (`npm run build`) passe ao final.