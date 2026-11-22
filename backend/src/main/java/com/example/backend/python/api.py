from pathlib import Path
from typing import List, Literal
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

from modelos.modelo_predicao_gol import ModeloPredicaoGol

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
    marcou_gol_real: int = Field(..., ge=0, le=1)

class LoteAvaliacaoInput(BaseModel):
    partidas: List[PartidaAvaliacaoItem] = Field(..., min_length=1)

# Carrega pipelines e métricas na inicialização do servidor
modelo_regressao = ModeloPredicaoGol.carregar(PASTA_ARTEFATOS / "modelo_regressao.joblib")
modelo_arvore = ModeloPredicaoGol.carregar(PASTA_ARTEFATOS / "modelo_arvore.joblib")

@app.post("/predict")
def prever_gol(dados: PartidaInput):
    entrada_df = pd.DataFrame([dados.model_dump()])[COLUNAS_FEATURES]
    return {
        "arvoreDecisao": modelo_arvore.predicao(entrada_df),
        "regressaoLogistica": modelo_regressao.predicao(entrada_df),
    }

@app.post("/test_manual")
def test_manual(dados: LoteAvaliacaoInput):
    df_lote = pd.DataFrame([dado.model_dump() for dado in dados.partidas])
    x_lote = df_lote[["chutes", "posse_de_bola", "passes", "escanteios", "local"]]
    y_lote = df_lote["marcou_gol_real"]
    metricas_arvore = modelo_arvore.teste(x_lote, y_lote)
    metricas_regressao = modelo_regressao.teste(x_lote, y_lote)
    return {
        "totalPartidas": len(y_lote),
        "arvoreDecisao": metricas_arvore,
        "regressaoLogistica": metricas_regressao,
    }

@app.get("/metricas")
def obter_metricas():
    return {
        "arvoreDecisao": modelo_arvore.metricas_globais,
        "regressaoLogistica": modelo_regressao.metricas_globais,
    }
