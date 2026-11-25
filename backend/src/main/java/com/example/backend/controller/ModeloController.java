package com.example.backend.controller;

import com.example.backend.dto.external.PythonMetricasResponse;
import com.example.backend.service.SimulacaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/modelos")
@RequiredArgsConstructor
public class ModeloController {

    private final SimulacaoService simulacaoService;

    @GetMapping("/metricas")
    public ResponseEntity<PythonMetricasResponse> obterMetricasGlobais() {
        return ResponseEntity.ok(simulacaoService.buscarMetricasGlobais());
    }
}