package com.example.backend.dto.external;

public record PythonPredictResponse(
        ModeloResultado arvoreDecisao,
        ModeloResultado regressaoLogistica
) {
    public record ModeloResultado(
            String modelo,
            Integer classePredita,
            Double probabilidadeGol
    ) {}
}