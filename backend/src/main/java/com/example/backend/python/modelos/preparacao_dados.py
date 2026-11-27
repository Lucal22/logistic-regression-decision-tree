import pandas as pd
from sklearn.model_selection import train_test_split


def carregar_e_preparar_dados(caminho_csv, alvo):
    df = pd.read_csv(caminho_csv)

    colunas_x = ["chutes", "posse_de_bola", "passes", "escanteios", "local"]
    x = df[colunas_x]

    if alvo == "gol":
        y = (df["gols_marcados"] >= 1).astype(int)
    elif alvo == "resultado":
        mapa_resultado = {"derrota": 0, "empate": 1, "vitoria": 2}
        y = df["resultado"].astype(str).str.strip().str.lower().map(mapa_resultado)
        if y.isna().any():
            raise ValueError(f"Valores inválidos em 'resultado': {df.loc[y.isna(), 'resultado'].unique()}")
    else:
        raise ValueError("O parâmetro 'alvo' deve ser 'gol' ou 'resultado'.")

    return train_test_split(x, y.astype(int), test_size=0.2, random_state=42, stratify=y.astype(int))