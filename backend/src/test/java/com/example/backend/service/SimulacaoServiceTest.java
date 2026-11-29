package com.example.backend.service;

import com.example.backend.client.MlInferenceClient;
import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.domain.models.SimulacaoPartida;
import com.example.backend.dto.external.PythonPredictResponse;
import com.example.backend.dto.external.PythonPredictResponse.*;
import com.example.backend.dto.request.PartidaRequestDTO;
import com.example.backend.exception.MlServiceUnavailableException;
import com.example.backend.repository.SimulacaoPartidaRepository;
import com.example.backend.service.AnaliseTaticaService.ResultadoConsolidado;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SimulacaoServiceTest {

    @Mock
    private MlInferenceClient mlInferenceClient;

    @Mock
    private SimulacaoPartidaRepository repository;

    @Mock
    private AnaliseTaticaService analiseTaticaService;

    @InjectMocks
    private SimulacaoService simulacaoService;

    @Test
    @DisplayName("Unit 8: Deve propagar MlServiceUnavailableException e não salvar no banco se API Python falhar")
    void devePropagarExcecaoQuandoServicoMlIndisponivel() {
        var request = new PartidaRequestDTO(15, 0.60, 480, 7, "mandante");
        when(mlInferenceClient.preverPartida(any()))
                .thenThrow(new MlServiceUnavailableException("API Python offline", new RuntimeException()));

        assertThrows(MlServiceUnavailableException.class, () -> simulacaoService.simularPartida(request));
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Unit 9: Deve orquestrar chamada ao ML, análise tática e persistência com sucesso")
    void deveSimularPartidaESalvarComSucesso() {
        var request = new PartidaRequestDTO(16, 0.62, 490, 8, "mandante");
        var predicao = new PythonPredictResponse(
                new GrupoPredicaoGol(
                        new ModeloGolResultado("ARVORE", 1, 0.85),
                        new ModeloGolResultado("REGRESSAO", 1, 0.78)
                ),
                new GrupoPredicaoResultado(
                        new ModeloResultadoPartida("ARVORE", 2, "VITORIA", 0.10, 0.10, 0.80),
                        new ModeloResultadoPartida("REGRESSAO", 2, "VITORIA", 0.12, 0.18, 0.70)
                )
        );

        when(mlInferenceClient.preverPartida(any())).thenReturn(predicao);
        when(analiseTaticaService.consolidarDecisao(any(), any(), any(), any()))
                .thenReturn(new ResultadoConsolidado(TendenciaOfensiva.ALTA_EFICIENCIA, "Manter pressão"));
        when(analiseTaticaService.analisarIndicadoresOfensivos(request))
                .thenReturn(List.of("Alto volume de finalizações (16 chutes)"));

        when(repository.save(any(SimulacaoPartida.class))).thenAnswer(invocation -> {
            SimulacaoPartida salva = invocation.getArgument(0);
            salva.setId(10L);
            salva.setDataHoraSimulacao(LocalDateTime.now());
            return salva;
        });

        var response = simulacaoService.simularPartida(request);

        assertEquals(10L, response.id());
        assertEquals(TendenciaOfensiva.ALTA_EFICIENCIA, response.tendenciaOfensiva());
        verify(repository, times(1)).save(any(SimulacaoPartida.class));
    }
}