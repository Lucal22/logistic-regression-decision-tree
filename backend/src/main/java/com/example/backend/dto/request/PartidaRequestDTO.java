package com.example.backend.dto.request;

import jakarta.validation.constraints.*;

public record PartidaRequestDTO(
        @NotNull(message = "O número de chutes é obrigatório")
        @Min(value = 0, message = "O número de chutes não pode ser negativo")
        Integer chutes,

        @NotNull(message = "A posse de bola é obrigatória")
        @DecimalMin(value = "0.0", message = "A posse de bola deve ser no mínimo 0.0")
        @DecimalMax(value = "1.0", message = "A posse de bola deve ser no máximo 1.0 (formato decimal, ex: 0.55)")
        Double posseDeBola,

        @NotNull(message = "O número de passes é obrigatório")
        @Min(value = 0, message = "O número de passes não pode ser negativo")
        Integer passes,

        @NotNull(message = "O número de escanteios é obrigatório")
        @Min(value = 0, message = "O número de escanteios não pode ser negativo")
        Integer escanteios,

        @NotBlank(message = "O local da partida é obrigatório")
        @Pattern(regexp = "mandante|visitante", message = "O local deve ser 'mandante' ou 'visitante'")
        String local
) {}