package com.example.backend.service;

import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.dto.external.PythonPredictResponse.ModeloResultado;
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
     * Cruza a predição da Árvore de Decisão com a Regressão Logística
     * para consolidar o veredito tático do SAD.
     */
    public ResultadoConsolidado consolidarDecisao(ModeloResultado arvore, ModeloResultado regressao) {
        boolean arvorePreveGol = arvore.classePredita() == 1;
        boolean regressaoPreveGol = regressao.classePredita() == 1;
        double mediaProbabilidade = (arvore.probabilidadeGol() + regressao.probabilidadeGol()) / 2.0;

        if (arvorePreveGol && regressaoPreveGol) {
            if (mediaProbabilidade >= 0.75) {
                return new ResultadoConsolidado(
                        TendenciaOfensiva.ALTA_EFICIENCIA,
                        "Alta Eficiência Ofensiva: ambos os modelos apontam forte probabilidade de gol. Manter agressividade no último terço."
                );
            } else {
                return new ResultadoConsolidado(
                        TendenciaOfensiva.TENDENCIA_POSITIVA,
                        "Tendência Positiva de Gol: consenso entre os modelos, porém com margem moderada. Buscar maior precisão nas finalizações."
                );
            }
        } else if (arvorePreveGol || regressaoPreveGol) {
            double maiorProbabilidade = Math.max(arvore.probabilidadeGol(), regressao.probabilidadeGol());
            if (maiorProbabilidade >= 0.70) {
                return new ResultadoConsolidado(
                        TendenciaOfensiva.DESEMPENHO_INCONSISTENTE,
                        "Desempenho Inconsistente (Alerta): divergência entre modelos, mas um indicador aponta pico ofensivo relevante."
                );
            } else {
                return new ResultadoConsolidado(
                        TendenciaOfensiva.DESEMPENHO_INCONSISTENTE,
                        "Desempenho Inconsistente: modelos divergem com probabilidades próximas ao limiar. Ajustar criação de jogadas."
                );
            }
        } else {
            return new ResultadoConsolidado(
                    TendenciaOfensiva.BAIXA_EFETIVIDADE,
                    "Baixa Efetividade Ofensiva: ambos os modelos indicam risco elevado de passar em branco. Aumentar volume de chutes e presença na área."
            );
        }
    }

    /**
     * [MÉTODO MCCABE 2]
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