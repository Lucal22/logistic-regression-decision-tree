from pathlib import Path
from typing import List, Literal
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

from modelos.modelo_predicao_gol import ModeloPredicaoGol
from modelos.modelo_predicao_resultado import ModeloPredicaoResultado

BASE_DIR = Path(__file__).resolve().parent
PASTA_ARTEFATOS = BASE_DIR / "artefatos"

app = FastAPI(title="API ML - Predição de Gols (SAD Futebol)", version="1.0.0")

COLUNAS_FEATURES = ["chutes", "posse_de_bola", "passes", "escanteios", "local"]

class PartidaInput(BaseModel):
    chutes: int = Field(..., ge=0)
    posse_de_bola: float = Field(..., ge=0.0, le=1.0)
    passes: int = Field(..., ge=0)
    escanteios: int = Field(..., ge=0)
    local: Literal["mandante", "visitante"]

class PartidaAvaliacaoItem(PartidaInput):
    marcou_gol_real: int = Field(..., ge=0, le=1, description="0 = Não marcou gol, 1 = Marcou gol")
    res_partida: int = Field(..., ge=0, le=2, description="0 = Derrota, 1 = Empate, 2 = Vitória")

class LoteAvaliacaoInput(BaseModel):
    partidas: List[PartidaAvaliacaoItem] = Field(..., min_length=1)

# Carrega pipelines e métricas na inicialização do servidor
modelo_regressao_gol = ModeloPredicaoGol.carregar(PASTA_ARTEFATOS / "modelo_regressao.joblib")
modelo_arvore_gol = ModeloPredicaoGol.carregar(PASTA_ARTEFATOS / "modelo_arvore.joblib")
modelo_regressao_res = ModeloPredicaoResultado.carregar(PASTA_ARTEFATOS / "modelo_regressao_resultado.joblib")
modelo_arvore_res = ModeloPredicaoResultado.carregar(PASTA_ARTEFATOS / "modelo_arvore_resultado.joblib")

@app.post("/predict")
def prever_partida(dados: PartidaInput):
    entrada_df = pd.DataFrame([dados.model_dump()])[COLUNAS_FEATURES]
    return {
        "predicaoGol": {
            "arvoreDecisao": modelo_arvore_gol.predicao(entrada_df),
            "regressaoLogistica": modelo_regressao_gol.predicao(entrada_df),
        },
        "predicaoResultado": {
            "arvoreDecisao": modelo_arvore_res.predicao(entrada_df),
            "regressaoLogistica": modelo_regressao_res.predicao(entrada_df),
        }
    }

@app.post("/test_manual")
def test_manual(dados: LoteAvaliacaoInput):
    df_lote = pd.DataFrame([dado.model_dump() for dado in dados.partidas])
    x_lote = df_lote[COLUNAS_FEATURES]
    y_lote_gol = df_lote["marcou_gol_real"]
    y_lote_res = df_lote["res_partida"]

    return {
        "totalPartidas": len(df_lote),
        "predicaoGol": {
            "arvoreDecisao": modelo_arvore_gol.teste(x_lote, y_lote_gol),
            "regressaoLogistica": modelo_regressao_gol.teste(x_lote, y_lote_gol),
        },
        "predicaoResultado": {
            "arvoreDecisao": modelo_arvore_res.teste(x_lote, y_lote_res),
            "regressaoLogistica": modelo_regressao_res.teste(x_lote, y_lote_res),
        },
    }

@app.get("/metricas")
def obter_metricas():
    return {
        "predicaoGol": {
            "arvoreDecisao": modelo_arvore_gol.metricas_globais,
            "regressaoLogistica": modelo_regressao_gol.metricas_globais,
        },
        "predicaoResultado": {
            "arvoreDecisao": modelo_arvore_res.metricas_globais,
            "regressaoLogistica": modelo_regressao_res.metricas_globais,
        }
    }
