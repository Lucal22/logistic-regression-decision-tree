package com.example.backend.dto.external;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record PythonTesteManualRequest(
        List<PythonPartidaAvaliacaoItem> partidas
) {
    public record PythonPartidaAvaliacaoItem(
            Integer chutes,
            @JsonProperty("posse_de_bola") Double posseDeBola,
            Integer passes,
            Integer escanteios,
            String local,
            @JsonProperty("marcou_gol_real") Integer marcouGolReal,
            @JsonProperty("res_partida") Integer resPartida
    ) {}
}
