package com.example.backend.dto.response;

import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.dto.external.PythonPredictResponse.GrupoPredicaoResultado;
import com.example.backend.dto.external.PythonPredictResponse.GrupoPredicaoGol;
import java.time.LocalDateTime;
import java.util.List;

public record SimulacaoResponseDTO(
        Long id,
        LocalDateTime dataHoraSimulacao,
        GrupoPredicaoGol predicaoGol,
        GrupoPredicaoResultado predicaoResultado,
        TendenciaOfensiva tendenciaOfensiva,
        String recomendacaoTatica,
        List<String> fatoresOfensivosIdentificados
) {}