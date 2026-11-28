package com.example.backend.dto.request;

import jakarta.validation.constraints.*;

public record PartidaTesteManualItemDTO(
        @NotNull @Min(0) Integer chutes,
        @NotNull @DecimalMin("0.0") @DecimalMax("1.0") Double posseDeBola,
        @NotNull @Min(0) Integer passes,
        @NotNull @Min(0) Integer escanteios,
        @NotBlank @Pattern(regexp = "mandante|visitante") String local,

        @NotNull(message = "O gabarito (marcouGolReal) é obrigatório")
        @Min(0) @Max(1)
        Integer marcouGolReal,
        @NotNull(message = "O gabarito (resPartida) é obrigatório")
        @Min(0) @Max(2)
        Integer resPartida

) {}