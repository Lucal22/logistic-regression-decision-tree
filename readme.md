# ⚽ Sistema de Apoio à Decisão (SAD) — Predição de Eficiência Ofensiva e Gols no Futebol

Aplicação full-stack desenvolvida para apoiar decisões táticas no futebol por meio da predição da probabilidade de um time marcar ao menos um gol (`1` = Marca Gol, `0` = Não Marca Gol) com base em estatísticas ofensivas da partida.

O sistema combina **dois modelos clássicos de Machine Learning** (**Árvore de Decisão** e **Regressão Logística**) executados em paralelo, cruzando suas predições por meio de regras de negócio para gerar recomendações táticas consolidadas, análise de fatores ofensivos e métricas comparativas de desempenho.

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

- **Variável-Alvo ($y$):** Conversão binária de `gols_marcados` (`1` quando `gols_marcados >= 1`; `0` quando `gols_marcados == 0`).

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