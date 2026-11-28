# ⚽ Sistema de Apoio à Decisão (SAD) — Predição de Gols e Resultados no Futebol

Aplicação full-stack desenvolvida para apoiar decisões táticas no futebol por meio de duas frentes preditivas baseadas em estatísticas ofensivas da partida:
1. **Predição de Gols (Classificação Binária):** Probabilidade de uma equipe marcar ao menos um gol (`1` = Marca Gol, `0` = Não Marca Gol).
2. **Predição de Resultado da Partida (Classificação Multiclasse):** Probabilidade do desfecho final da equipe no jogo (`2` = Vitória, `1` = Empate, `0` = Derrota).

O sistema combina **dois algoritmos clássicos de Machine Learning** (**Árvore de Decisão** e **Regressão Logística**) executados em paralelo para ambas as tarefas (4 modelos treinados), cruzando suas predições por meio de regras de negócio para gerar recomendações táticas consolidadas, análise de fatores ofensivos e métricas comparativas de desempenho.

---

## 📊 Origem e Preparação dos Dados

Os dados históricos utilizados para o treinamento e validação dos modelos foram extraídos do repositório público:
- **Fonte:** [BrasileiraoAnalise (GitHub)](https://github.com/raulrosapacheco/BrasileiraoAnalise)

### Variáveis Utilizadas (Features)
A partir dos registros de partidas do Campeonato Brasileiro, foram selecionadas **5 variáveis de entrada ($X$)** para evitar vazamento de dados (*data leakage*) e representar o volume ofensivo e o mando de campo:
1. `chutes` — Total de finalizações da equipe na partida.
2. `posse_de_bola` — Percentual de posse de bola normalizado em decimal (`0.0` a `1.0`).
3. `passes` — Total de passes realizados.
4. `escanteios` — Total de escanteios a favor.
5. `local` — Mando de campo (`"mandante"` ou `"visitante"`).

### Variáveis-Alvo ($y$)
- **Modelo de Gols ($y_{gol}$):** Conversão binária de `gols_marcados` (`1` quando `gols_marcados >= 1`; `0` quando `gols_marcados == 0`).
- **Modelo de Resultado ($y_{res}$):** Mapeamento multiclasse da coluna `resultado` (`0` = `"derrota"`, `1` = `"empate"`, `2` = `"vitoria"`).

---

## 🏗️ Arquitetura e Funcionamento

O projeto é dividido em três camadas desacopladas que se comunicam via API REST:

```text
┌─────────────────────┐      REST (JSON)      ┌──────────────────────────┐      REST (JSON)      ┌───────────────────────────┐
│   Frontend Web      │ ────────────────────▶ │   Backend Core           │ ────────────────────▶ │   Microserviço de ML     │
│   Next.js + TS      │                       │   Java 21 + Spring Boot  │                       │   Python + FastAPI        │
│                     │ ◀──────────────────── │                          │ ◀──────────────────── │                          │
└─────────────────────┘                       └────────────┬─────────────┘                       └───────────────────────────┘
                                                           │                                               │
                                                           ▼                                               ▼
                                              ┌──────────────────────────┐                       ┌───────────────────────────┐
                                              │   Banco de Dados         │                       │   Modelos Serializados    │
                                              │   PostgreSQL             │                       │   scikit-learn (.joblib)  │
                                              └──────────────────────────┘                       └───────────────────────────┘