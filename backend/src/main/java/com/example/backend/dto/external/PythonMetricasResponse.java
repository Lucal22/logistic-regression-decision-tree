package com.example.backend.dto.external;

public record PythonMetricasResponse(
        PythonMetricasModeloDTO arvoreDecisao,
        PythonMetricasModeloDTO regressaoLogistica
) {}
