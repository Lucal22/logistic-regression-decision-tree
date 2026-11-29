package com.example.backend.service;

import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.dto.external.PythonPredictResponse.ModeloGolResultado;
import com.example.backend.dto.external.PythonPredictResponse.ModeloResultadoPartida;
import com.example.backend.dto.request.PartidaRequestDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AnaliseTaticaService {

    public record ResultadoConsolidado(
            TendenciaOfensiva tendencia,
            String recomendacao
    ) {}

    /**
     * [MÉTODO MCCABE 1]
     *  Nós (N): 14 nós
     *  Arestas (E): 20 arestas
     * V(G) = E - N + 2 = 20 - 14 + 2 = 8
     * Cruza a predição de Gol e de Resultado (Vitória/Empate/Derrota)
     * entre Árvore de Decisão e Regressão Logística.
     */
    public ResultadoConsolidado consolidarDecisao(
            ModeloGolResultado arvoreGol,
            ModeloGolResultado regressaoGol,
            ModeloResultadoPartida arvoreRes,
            ModeloResultadoPartida regressaoRes
    ) {
        boolean consensoGol = arvoreGol.classePredicao() == 1 && regressaoGol.classePredicao() == 1;
        boolean consensoVitoria = arvoreRes.classePredicao() == 2 && regressaoRes.classePredicao() == 2;
        boolean consensoDerrota = arvoreRes.classePredicao() == 0 && regressaoRes.classePredicao() == 0;
        double mediaProbGol = (arvoreGol.probabilidadeGol() + regressaoGol.probabilidadeGol()) / 2.0;

        if (consensoGol && consensoVitoria) {
            if (mediaProbGol >= 0.75) {
                return new ResultadoConsolidado(
                        TendenciaOfensiva.ALTA_EFICIENCIA,
                        "Alta Eficiência e Domínio: ambos os modelos apontam gol e vitória com forte confiança. Manter agressividade ofensiva."
                );
            }
            return new ResultadoConsolidado(
                    TendenciaOfensiva.TENDENCIA_POSITIVA,
                    "Cenário Favorável: consenso de gol e vitória, mas com margem moderada. Buscar maior precisão nas finalizações."
            );
        } else if (consensoGol && consensoDerrota) {
            return new ResultadoConsolidado(
                    TendenciaOfensiva.DESEMPENHO_INCONSISTENTE,
                    "Alerta Tático (Gol sem Vitória): modelos indicam tendência de marcar gol, mas apontam risco de derrota. Reforçar recomposição defensiva."
            );
        } else if (arvoreGol.classePredicao() == 1 || regressaoGol.classePredicao() == 1) {
            return new ResultadoConsolidado(
                    TendenciaOfensiva.DESEMPENHO_INCONSISTENTE,
                    "Cenário Equilibrado / Divergente: modelos divergem quanto ao gol ou resultado ("
                            + arvoreRes.rotulo() + " vs " + regressaoRes.rotulo() + "). Ajustar criação de jogadas."
            );
        } else {
            return new ResultadoConsolidado(
                    TendenciaOfensiva.BAIXA_EFETIVIDADE,
                    "Baixa Efetividade Ofensiva: modelos indicam alto risco de passar em branco (tendência de "
                            + arvoreRes.rotulo() + "). Aumentar presença na área."
            );
        }
    }

    /**
     * [MÉTODO MCCABE 2]
     * Nós (N): 21 nós
     * Arestas (E): 32 arestas
     * V(G) = E - N + 2 = 32 - 21 + 2 = 13
     * Avalia os indicadores estatísticos da partida para gerar fatores explicativos.
     */
    public List<String> analisarIndicadoresOfensivos(PartidaRequestDTO partida) {
        List<String> fatores = new ArrayList<>();
        List<String> indicadores = List.of("CHUTES", "POSSE", "PASSES", "ESCANTEIOS", "LOCAL");

        for (String indicador : indicadores) {
            if ("CHUTES".equals(indicador) && partida.chutes() >= 14) {
                fatores.add("Alto volume de finalizações (" + partida.chutes() + " chutes)");
            } else if ("POSSE".equals(indicador) && partida.posseDeBola() >= 0.58) {
                fatores.add("Domínio territorial com posse elevada (" + Math.round(partida.posseDeBola() * 100) + "%)");
            } else if ("PASSES".equals(indicador) && partida.passes() >= 450) {
                fatores.add("Boa circulação e construção ofensiva (" + partida.passes() + " passes)");
            } else if ("ESCANTEIOS".equals(indicador) && partida.escanteios() >= 7) {
                fatores.add("Pressão constante com bolas paradas (" + partida.escanteios() + " escanteios)");
            } else if ("LOCAL".equals(indicador) && "mandante".equals(partida.local())) {
                fatores.add("Vantagem de jogar como mandante");
            }
        }

        if (fatores.isEmpty()) {
            fatores.add("Nenhum indicador ofensivo acima da média identificado");
        }

        return fatores;
    }
}