package com.example.backend.dto.response;

import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.dto.external.PythonPredictResponse.ModeloResultado;
import java.time.LocalDateTime;
import java.util.List;

public record SimulacaoResponseDTO(
        Long id,
        LocalDateTime dataHoraSimulacao,
        ModeloResultado arvoreDecisao,
        ModeloResultado regressaoLogistica,
        TendenciaOfensiva tendenciaOfensiva,
        String recomendacaoTatica,
        List<String> fatoresOfensivosIdentificados
) {}