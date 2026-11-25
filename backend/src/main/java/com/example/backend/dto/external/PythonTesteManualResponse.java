package com.example.backend.dto.external;

public record PythonTesteManualResponse(
        Integer totalPartidas,
        PythonMetricasModeloDTO arvoreDecisao,
        PythonMetricasModeloDTO regressaoLogistica
) {}