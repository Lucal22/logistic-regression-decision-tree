from pathlib import Path

from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier

from modelos.modelo_predicao_gol import ModeloPredicaoGol
from modelos.modelo_predicao_resultado import ModeloPredicaoResultado
from modelos.preparacao_dados import carregar_e_preparar_dados

if __name__ == "__main__":
    BASE_DIR = Path(__file__).resolve().parent
    caminho_csv = BASE_DIR / "data" / "dados transformados" / "dataset_unificado.csv"
    X_train_gol, X_test_gol, y_train_gol, y_test_gol = carregar_e_preparar_dados(caminho_csv,"gol")
    X_train_res, X_test_res, y_train_res, y_test_res = carregar_e_preparar_dados(caminho_csv, "resultado")

    # Instancia e treina Regressão Logística para predição de gol
    reg_logistica = ModeloPredicaoGol(
        nome="REGRESSÃO LOGISTICA",
        estimador=LogisticRegression(max_iter=1000, random_state=42),
        usar_scaler=True,
    )
    reg_logistica.treino(X_train_gol, y_train_gol)
    print("Regressão Logística:", reg_logistica.teste(X_test_gol, y_test_gol))
    reg_logistica.save("artefatos/modelo_regressao.joblib")

    # Instancia e treina Árvore de Decisão para predição de gol
    arvore = ModeloPredicaoGol(
        nome="ARVORE DE DECISAO",
        estimador=DecisionTreeClassifier(max_depth=5, random_state=42),
        usar_scaler=False,
    )
    arvore.treino(X_train_gol, y_train_gol)
    print("Árvore de Decisão:", arvore.teste(X_test_gol, y_test_gol))
    arvore.save("artefatos/modelo_arvore.joblib")


    # Instancia e treina Regressão Logística para predição de resultado
    reg_logistica_res = ModeloPredicaoResultado(
        nome="REGRESSÃO LOGISTICA",
        estimador=LogisticRegression(max_iter=1000, random_state=42),
        usar_scaler=True,
    )
    reg_logistica_res.treino(X_train_res, y_train_res)
    print("Regressão Logística:", reg_logistica_res.teste(X_test_res, y_test_res))
    reg_logistica_res.save("artefatos/modelo_regressao_resultado.joblib")

    # Instancia e treina Árvore de Decisão para predição de resultado
    arvore_res = ModeloPredicaoResultado(
        nome="ARVORE DE DECISAO",
        estimador=DecisionTreeClassifier(max_depth=5, random_state=42),
        usar_scaler=False,
    )
    arvore_res.treino(X_train_res, y_train_res)
    print("Árvore de Decisão:", arvore_res.teste(X_test_res, y_test_res))
    arvore_res.save("artefatos/modelo_arvore_resultado.joblib")