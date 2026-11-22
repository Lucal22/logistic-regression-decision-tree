import numpy as np
import pandas as pd

# 1. Importar os CSVs
df_partidas = pd.read_csv("../data/dados coletados/partidas_final.csv")
df_estatisticas = pd.read_csv("../data/dados coletados/estatisticas_final.csv")

# Padroniza espaços em branco nos nomes dos clubes para evitar falhas na comparação
df_estatisticas["clube"] = df_estatisticas["clube"].str.strip()
df_partidas["mandante"] = df_partidas["mandante"].str.strip()
df_partidas["visitante"] = df_partidas["visitante"].str.strip()

# 2. Juntar os DataFrames trazendo apenas as colunas necessárias de partidas_final
colunas_partidas = [
    "partida_id",
    "mandante",
    "visitante",
    "mandante_placar",
    "visitante_placar",
]
df_merged = pd.merge(
    df_estatisticas,
    df_partidas[colunas_partidas],
    on="partida_id",
    how="inner",
)

# 3. Criar a coluna local (mandante ou visitante)
eh_mandante = df_merged["clube"] == df_merged["mandante"]
df_merged["local"] = np.where(eh_mandante, "mandante", "visitante")

# 4. Criar a coluna gols_marcados
df_merged["gols_marcados"] = np.where(
    eh_mandante, df_merged["mandante_placar"], df_merged["visitante_placar"]
)
gols_sofridos = np.where(
    eh_mandante, df_merged["visitante_placar"], df_merged["mandante_placar"]
)

# 5. Criar a coluna resultado (vitoria, derrota ou empate)
condicoes = [
    df_merged["gols_marcados"] > gols_sofridos,
    df_merged["gols_marcados"] < gols_sofridos,
]
escolhas = ["vitoria", "derrota"]
df_merged["resultado"] = np.select(condicoes, escolhas, default="empate")

# 6. Manter apenas as colunas originais de estatisticas_final + as 3 novas colunas
colunas_finais = list(df_estatisticas.columns) + [
    "gols_marcados",
    "resultado",
    "local",
]
df_final = df_merged[colunas_finais]

# 7. Salvar o novo CSV
df_final.to_csv("../data/dados transformados/dataset_unificado.csv", index=False)

print(df_final.head())