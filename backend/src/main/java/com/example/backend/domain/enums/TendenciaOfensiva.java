package com.example.backend.domain.enums;

public enum TendenciaOfensiva {
    ALTA_EFICIENCIA,       // Ambos preveem gol com média >= 75%
    TENDENCIA_POSITIVA,    // Ambos preveem gol com média < 75%
    DESEMPENHO_INCONSISTENTE, // Modelos divergem (um diz 1, outro diz 0)
    BAIXA_EFETIVIDADE      // Ambos preveem ausência de gol (0)
}