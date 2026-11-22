import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder


def carregar_e_preparar_dados(caminho_csv):
    df = pd.read_csv(caminho_csv)

    colunas_x = ["chutes", "posse_de_bola", "passes" , "escanteios", "local"]
    x = df[colunas_x]

    y = (df["gols_marcados"] >= 1).astype(int)


    return train_test_split(x, y, test_size=0.2, random_state=42, stratify=y)

class ModeloPredicaoGol:
    def __init__(self, nome, estimador, usar_scaler= True):
        self.nome = nome
        self.metricas = {}

        colunas_num = ["chutes", "posse_de_bola", "passes" , "escanteios"]
        colunas_cat = ["local"]

        transformador_num = StandardScaler() if usar_scaler else "passthrough"

        preprocessador = ColumnTransformer(
            transformers=[
                ("num", transformador_num, colunas_num),
                ("cat", OneHotEncoder(drop="if_binary"), colunas_cat),
            ]
        )

        self.pipeline = Pipeline(
            steps=[
                ("preprocessamento", preprocessador),
                ("modelo", estimador),
            ]
        )

    @classmethod
    def carregar(cls, caminho_arquivo):
        dados = joblib.load(caminho_arquivo)
        instancia = cls.__new__(cls)
        instancia.pipeline = dados["pipeline"]
        instancia.metricas = dados["metricas"]
        instancia.nome = dados.get("nome", "MODELO")
        instancia.metricas_globais = dados["metricas"].copy()
        return instancia

    def treino(self, x_train, y_train):
        self.pipeline.fit(x_train, y_train)

    def teste(self, x_test, y_test):
        y_pred = self.pipeline.predict(x_test)
        self.metricas = {
            "acuracia": round(float(accuracy_score(y_test, y_pred)), 4),
            "precisao": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
            "f1_score": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
            "matriz": confusion_matrix(y_test, y_pred).tolist(),
        }
        return self.metricas


    def predicao(self, dados_partida):
        classe = int(self.pipeline.predict(dados_partida)[0])
        probabilidade = float(self.pipeline.predict_proba(dados_partida)[0][1])
        return {
            "modelo": self.nome,
            "classePredita": classe,
            "probabilidadeGol": round(probabilidade, 4),
        }

    def save(self, caminho_arquivo):
        joblib.dump(
            {"nome": self.nome,"pipeline": self.pipeline, "metricas": self.metricas},
            caminho_arquivo,
        )


