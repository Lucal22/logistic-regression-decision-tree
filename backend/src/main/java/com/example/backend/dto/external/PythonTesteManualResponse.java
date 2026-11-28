package com.example.backend.dto.external;

public record PythonTesteManualResponse(
        Integer totalPartidas,
        GrupoTesteManualGol predicaoGol,
        GrupoTesteManualResultado predicaoResultado
) {
    public record GrupoTesteManualGol(
            PythonMetricasModeloDTO arvoreDecisao,
            PythonMetricasModeloDTO regressaoLogistica
    ){}
    public record GrupoTesteManualResultado(
            PythonMetricasModeloDTO arvoreDecisao,
            PythonMetricasModeloDTO regressaoLogistica
    ){}
}