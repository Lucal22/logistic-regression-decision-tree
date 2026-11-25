package com.example.backend.controller;

import com.example.backend.dto.external.PythonTesteManualResponse;
import com.example.backend.dto.request.PartidaRequestDTO;
import com.example.backend.dto.request.TesteManualRequestDTO;
import com.example.backend.dto.response.SimulacaoResponseDTO;
import com.example.backend.service.SimulacaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/simulacoes")
@RequiredArgsConstructor
public class SimulacaoController {

    private final SimulacaoService simulacaoService;

    @PostMapping
    public ResponseEntity<SimulacaoResponseDTO> simularPartida(@Valid @RequestBody PartidaRequestDTO request) {
        SimulacaoResponseDTO response = simulacaoService.simularPartida(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<SimulacaoResponseDTO>> listarHistorico() {
        return ResponseEntity.ok(simulacaoService.listarHistorico());
    }

    @PostMapping("/test-manual")
    public ResponseEntity<PythonTesteManualResponse> avaliarLoteManual(@Valid @RequestBody TesteManualRequestDTO request) {
        return ResponseEntity.ok(simulacaoService.avaliarLoteManual(request));
    }
}