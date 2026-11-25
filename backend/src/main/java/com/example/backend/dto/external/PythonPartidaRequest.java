package com.example.backend.dto.external;

import com.fasterxml.jackson.annotation.JsonProperty;

public record PythonPartidaRequest(
        Integer chutes,
        @JsonProperty("posse_de_bola") Double posseDeBola,
        Integer passes,
        Integer escanteios,
        String local
) {}