package com.example.backend.service;

import com.example.backend.client.MlInferenceClient;
import com.example.backend.domain.models.SimulacaoPartida;
import com.example.backend.dto.external.*;
import com.example.backend.dto.external.PythonPredictResponse.ModeloResultado;
import com.example.backend.dto.external.PythonTesteManualRequest.PythonPartidaAvaliacaoItem;
import com.example.backend.dto.request.PartidaRequestDTO;
import com.example.backend.dto.request.TesteManualRequestDTO;
import com.example.backend.dto.response.SimulacaoResponseDTO;
import com.example.backend.repository.SimulacaoPartidaRepository;
import com.example.backend.service.AnaliseTaticaService.ResultadoConsolidado;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SimulacaoService {

    private final MlInferenceClient mlInferenceClient;
    private final SimulacaoPartidaRepository repository;
    private final AnaliseTaticaService analiseTaticaService;

    @Transactional
    public SimulacaoResponseDTO simularPartida(PartidaRequestDTO request) {
        // DTO Java -> DTO Python
        PythonPartidaRequest pythonRequest = new PythonPartidaRequest(
                request.chutes(),
                request.posseDeBola(),
                request.passes(),
                request.escanteios(),
                request.local()
        );

        // FastAPI
        PythonPredictResponse predicao = mlInferenceClient.preverGol(pythonRequest);

        // Compara as duas predições
        ResultadoConsolidado consolidado = analiseTaticaService.consolidarDecisao(
                predicao.arvoreDecisao(),
                predicao.regressaoLogistica()
        );
        List<String> fatores = analiseTaticaService.analisarIndicadoresOfensivos(request);

        // Monta a entidade e SALVA NO POSTGRESQL
        SimulacaoPartida entidade = SimulacaoPartida.builder()
                .chutes(request.chutes())
                .posseDeBola(request.posseDeBola())
                .passes(request.passes())
                .escanteios(request.escanteios())
                .local(request.local())
                .arvoreClassePredita(predicao.arvoreDecisao().classePredita())
                .arvoreProbabilidadeGol(predicao.arvoreDecisao().probabilidadeGol())
                .regressaoClassePredita(predicao.regressaoLogistica().classePredita())
                .regressaoProbabilidadeGol(predicao.regressaoLogistica().probabilidadeGol())
                .tendenciaOfensiva(consolidado.tendencia())
                .recomendacaoTatica(consolidado.recomendacao())
                .build();

        SimulacaoPartida salva = repository.save(entidade);

        return new SimulacaoResponseDTO(
                salva.getId(),
                salva.getDataHoraSimulacao(),
                predicao.arvoreDecisao(),
                predicao.regressaoLogistica(),
                salva.getTendenciaOfensiva(),
                salva.getRecomendacaoTatica(),
                fatores
        );
    }

    @Transactional(readOnly = true)
    public List<SimulacaoResponseDTO> listarHistorico() {
        return repository.findAllByOrderByDataHoraSimulacaoDesc()
                .stream()
                .map(s -> new SimulacaoResponseDTO(
                        s.getId(),
                        s.getDataHoraSimulacao(),
                        new ModeloResultado("ARVORE DE DECISAO", s.getArvoreClassePredita(), s.getArvoreProbabilidadeGol()),
                        new ModeloResultado("REGRESSÃO LOGISTICA", s.getRegressaoClassePredita(), s.getRegressaoProbabilidadeGol()),
                        s.getTendenciaOfensiva(),
                        s.getRecomendacaoTatica(),
                        List.of()
                ))
                .toList();
    }

    public PythonTesteManualResponse avaliarLoteManual(TesteManualRequestDTO request) {
        List<PythonPartidaAvaliacaoItem> itensPython = request.partidas().stream()
                .map(p -> new PythonPartidaAvaliacaoItem(
                        p.chutes(),
                        p.posseDeBola(),
                        p.passes(),
                        p.escanteios(),
                        p.local(),
                        p.marcouGolReal()
                ))
                .toList();

        return mlInferenceClient.executarTesteManual(new PythonTesteManualRequest(itensPython));
    }

    public PythonMetricasResponse buscarMetricasGlobais() {
        return mlInferenceClient.obterMetricasGlobais();
    }
}