package com.example.backend.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record TesteManualRequestDTO(
        @NotEmpty(message = "A lista de partidas para teste não pode estar vazia")
        List<@Valid PartidaTesteManualItemDTO> partidas
) {}
