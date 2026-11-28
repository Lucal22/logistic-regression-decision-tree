import joblib

from sklearn.compose import ColumnTransformer
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder

class ModeloPredicaoResultado:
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
            # average="weighted" pondera cada classe pelo número de amostras reais
            "precisao": round(float(precision_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
            "f1_score": round(float(f1_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
            # Matriz 3x3 (Derrota, Empate, Vitória)
            "matriz": confusion_matrix(y_test, y_pred, labels=[0, 1, 2]).tolist(),
        }
        return self.metricas

    def predicao(self, dados_partida):
        rotulos = {0: "DERROTA", 1: "EMPATE", 2: "VITORIA"}
        classe = int(self.pipeline.predict(dados_partida)[0])
        probs = self.pipeline.predict_proba(dados_partida)[0]  # retorna vetor com 3 probabilidades

        return {
            "modelo": self.nome,
            "classePredicao": classe,
            "rotulo": rotulos[classe],
            "probabilidadeDerrota": round(float(probs[0]), 4),
            "probabilidadeEmpate": round(float(probs[1]), 4),
            "probabilidadeVitoria": round(float(probs[2]), 4),
        }

    def save(self, caminho_arquivo):
        joblib.dump(
            {"nome": self.nome,"pipeline": self.pipeline, "metricas": self.metricas},
            caminho_arquivo,
        )


