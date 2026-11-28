package com.example.backend.service;

import com.example.backend.client.MlInferenceClient;
import com.example.backend.domain.models.SimulacaoPartida;
import com.example.backend.dto.external.*;
import com.example.backend.dto.external.PythonPredictResponse.*;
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
        PythonPredictResponse predicao = mlInferenceClient.preverPartida(pythonRequest);

        // Compara as predições
        ResultadoConsolidado consolidado = analiseTaticaService.consolidarDecisao(
                predicao.predicaoGol().arvoreDecisao(),
                predicao.predicaoGol().regressaoLogistica(),
                predicao.predicaoResultado().arvoreDecisao(),
                predicao.predicaoResultado().regressaoLogistica()
        );
        List<String> fatores = analiseTaticaService.analisarIndicadoresOfensivos(request);

        // Monta a entidade e SALVA NO POSTGRESQL
        SimulacaoPartida entidade = SimulacaoPartida.builder()
                .chutes(request.chutes())
                .posseDeBola(request.posseDeBola())
                .passes(request.passes())
                .escanteios(request.escanteios())
                .local(request.local())
                .arvoreClassePredicao(predicao.predicaoGol().arvoreDecisao().classePredicao())
                .arvoreProbabilidadeGol(predicao.predicaoGol().arvoreDecisao().probabilidadeGol())
                .regressaoClassePredicao(predicao.predicaoGol().regressaoLogistica().classePredicao())
                .regressaoProbabilidadeGol(predicao.predicaoGol().regressaoLogistica().probabilidadeGol())

                .arvoreClassePredicaoResultado(predicao.predicaoResultado().arvoreDecisao().classePredicao())
                .arvoreProbabilidadeVitoria(predicao.predicaoResultado().arvoreDecisao().probabilidadeVitoria())
                .arvoreProbabilidadeDerrota(predicao.predicaoResultado().arvoreDecisao().probabilidadeDerrota())
                .arvoreProbabilidadeEmpate(predicao.predicaoResultado().arvoreDecisao().probabilidadeEmpate())
                .regressaoClassePredicaoResultado(predicao.predicaoResultado().regressaoLogistica().classePredicao())
                .regressaoProbabilidadeVitoria(predicao.predicaoResultado().regressaoLogistica().probabilidadeVitoria())
                .regressaoProbabilidadeDerrota(predicao.predicaoResultado().regressaoLogistica().probabilidadeDerrota())
                .regressaoProbabilidadeEmpate(predicao.predicaoResultado().regressaoLogistica().probabilidadeEmpate())
                .tendenciaOfensiva(consolidado.tendencia())
                .recomendacaoTatica(consolidado.recomendacao())
                .build();

        SimulacaoPartida salva = repository.save(entidade);

        return new SimulacaoResponseDTO(
                salva.getId(),
                salva.getDataHoraSimulacao(),
                predicao.predicaoGol(),
                predicao.predicaoResultado(),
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
                        new GrupoPredicaoGol(
                                new ModeloGolResultado(
                                        "ARVORE DE DECISAO",
                                        s.getArvoreClassePredicao(),
                                        s.getArvoreProbabilidadeGol()
                                ),
                                new ModeloGolResultado(
                                        "REGRESSÃO LOGISTICA",
                                        s.getRegressaoClassePredicao(),
                                        s.getRegressaoProbabilidadeGol()
                                )
                        ),
                        new GrupoPredicaoResultado(
                                new ModeloResultadoPartida(
                                        "ARVORE DE DECISAO",
                                        s.getArvoreClassePredicaoResultado(),
                                        converterRotuloResultado(s.getArvoreClassePredicaoResultado()),
                                        s.getArvoreProbabilidadeDerrota(),
                                        s.getArvoreProbabilidadeEmpate(),
                                        s.getArvoreProbabilidadeVitoria()
                                ),
                                new ModeloResultadoPartida(
                                        "REGRESSÃO LOGISTICA",
                                        s.getRegressaoClassePredicaoResultado(),
                                        converterRotuloResultado(s.getRegressaoClassePredicaoResultado()),
                                        s.getRegressaoProbabilidadeDerrota(),
                                        s.getRegressaoProbabilidadeEmpate(),
                                        s.getRegressaoProbabilidadeVitoria()
                                )
                        ),
                        s.getTendenciaOfensiva(),
                        s.getRecomendacaoTatica(),
                        List.of()
                ))
                .toList();
    }

    private String converterRotuloResultado(Integer classe) {
        if (classe == null) return null;
        return switch (classe) {
            case 0 -> "DERROTA";
            case 1 -> "EMPATE";
            case 2 -> "VITORIA";
            default -> "DESCONHECIDO";
        };
    }

    public PythonTesteManualResponse avaliarLoteManual(TesteManualRequestDTO request) {
        List<PythonPartidaAvaliacaoItem> itensPython = request.partidas().stream()
                .map(p -> new PythonPartidaAvaliacaoItem(
                        p.chutes(),
                        p.posseDeBola(),
                        p.passes(),
                        p.escanteios(),
                        p.local(),
                        p.marcouGolReal(),
                        p.resPartida()
                ))
                .toList();

        return mlInferenceClient.executarTesteManual(new PythonTesteManualRequest(itensPython));
    }

    public PythonMetricasResponse buscarMetricasGlobais() {
        return mlInferenceClient.obterMetricasGlobais();
    }
}