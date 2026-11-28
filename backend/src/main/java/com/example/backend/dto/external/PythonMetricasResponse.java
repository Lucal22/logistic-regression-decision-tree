package com.example.backend.dto.external;

public record PythonMetricasResponse(
        GrupoMetricasGol predicaoGol,
        GrupoMetricasResultado predicaoResultado

) {
    public record GrupoMetricasGol(
            PythonMetricasModeloDTO arvoreDecisao,
            PythonMetricasModeloDTO regressaoLogistica

    ){}
    public record GrupoMetricasResultado(
            PythonMetricasModeloDTO arvoreDecisao,
            PythonMetricasModeloDTO regressaoLogistica
    ){}


}
