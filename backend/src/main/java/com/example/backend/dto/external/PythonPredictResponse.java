package com.example.backend.dto.external;

public record PythonPredictResponse(
        GrupoPredicaoGol predicaoGol,
        GrupoPredicaoResultado predicaoResultado
) {
    public record GrupoPredicaoGol(
            ModeloGolResultado arvoreDecisao,
            ModeloGolResultado regressaoLogistica
    ) {}

    public record GrupoPredicaoResultado(
            ModeloResultadoPartida arvoreDecisao,
            ModeloResultadoPartida regressaoLogistica
    ) {}

    public record ModeloGolResultado(
            String modelo,
            Integer classePredita,
            Double probabilidadeGol
    ) {}

    public record ModeloResultadoPartida(
            String modelo,
            Integer classePredita,
            String rotulo,
            Double probabilidadeDerrota,
            Double probabilidadeEmpate,
            Double probabilidadeVitoria
    ) {}
}