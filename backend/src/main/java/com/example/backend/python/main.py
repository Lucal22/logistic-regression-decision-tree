from pathlib import Path

from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier

from modelos.modelo_predicao_gol import carregar_e_preparar_dados, ModeloPredicaoGol

if __name__ == "__main__":
    BASE_DIR = Path(__file__).resolve().parent
    caminho_csv = BASE_DIR / "data" / "dados transformados" / "dataset_unificado.csv"
    X_train, X_test, y_train, y_test = carregar_e_preparar_dados(caminho_csv)

    # Instancia e treina Regressão Logística
    reg_logistica = ModeloPredicaoGol(
        nome="REGRESSÃO LOGISTICA",
        estimador=LogisticRegression(max_iter=1000, random_state=42),
        usar_scaler=True,
    )
    reg_logistica.treino(X_train, y_train)
    print("Regressão Logística:", reg_logistica.teste(X_test, y_test))
    reg_logistica.save("artefatos/modelo_regressao.joblib")

    # Instancia e treina Árvore de Decisão
    arvore = ModeloPredicaoGol(
        nome="ARVORE DE DECISAO",
        estimador=DecisionTreeClassifier(max_depth=5, random_state=42),
        usar_scaler=False,
    )
    arvore.treino(X_train, y_train)
    print("Árvore de Decisão:", arvore.teste(X_test, y_test))
    arvore.save("artefatos/modelo_arvore.joblib")