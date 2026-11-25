package com.example.backend.dto.external;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record PythonMetricasModeloDTO(
        Double acuracia,
        Double precisao,
        Double recall,
        @JsonProperty("f1_score") Double f1Score,
        List<List<Integer>> matriz
) {}