package com.example.backend.service;

import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.dto.external.PythonPredictResponse.ModeloGolResultado;
import com.example.backend.dto.external.PythonPredictResponse.ModeloResultadoPartida;
import com.example.backend.dto.request.PartidaRequestDTO;
import com.example.backend.service.AnaliseTaticaService.ResultadoConsolidado;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class AnaliseTaticaServiceTest {

    private AnaliseTaticaService service;

    @BeforeEach
    void setUp() {
        service = new AnaliseTaticaService();
    }

    @Test
    @DisplayName("Unit 1: Deve retornar ALTA_EFICIENCIA quando há consenso de gol (>= 75%) e vitória")
    void deveRetornarAltaEficienciaQuandoConsensoGolEVitoriaComAltaProbabilidade() {
        var arvoreGol = new ModeloGolResultado("ARVORE", 1, 0.80);
        var regGol = new ModeloGolResultado("REGRESSAO", 1, 0.76);
        var arvoreRes = new ModeloResultadoPartida("ARVORE", 2, "VITORIA", 0.10, 0.15, 0.75);
        var regRes = new ModeloResultadoPartida("REGRESSAO", 2, "VITORIA", 0.12, 0.18, 0.70);

        ResultadoConsolidado resultado = service.consolidarDecisao(arvoreGol, regGol, arvoreRes, regRes);

        assertEquals(TendenciaOfensiva.ALTA_EFICIENCIA, resultado.tendencia());
        assertTrue(resultado.recomendacao().contains("Alta Eficiência e Domínio"));
    }

    @Test
    @DisplayName("Unit 2: Deve retornar TENDENCIA_POSITIVA quando há consenso de gol (< 75%) e vitória")
    void deveRetornarTendenciaPositivaQuandoConsensoGolEVitoriaComProbabilidadeModerada() {
        var arvoreGol = new ModeloGolResultado("ARVORE", 1, 0.60);
        var regGol = new ModeloGolResultado("REGRESSAO", 1, 0.65);
        var arvoreRes = new ModeloResultadoPartida("ARVORE", 2, "VITORIA", 0.20, 0.25, 0.55);
        var regRes = new ModeloResultadoPartida("REGRESSAO", 2, "VITORIA", 0.22, 0.28, 0.50);

        ResultadoConsolidado resultado = service.consolidarDecisao(arvoreGol, regGol, arvoreRes, regRes);

        assertEquals(TendenciaOfensiva.TENDENCIA_POSITIVA, resultado.tendencia());
        assertTrue(resultado.recomendacao().contains("Cenário Favorável"));
    }

    @Test
    @DisplayName("Unit 3: Deve retornar DESEMPENHO_INCONSISTENTE (Alerta) quando há consenso de gol mas consenso de derrota")
    void deveRetornarAlertaTaticoQuandoConsensoGolEConsensoDerrota() {
        var arvoreGol = new ModeloGolResultado("ARVORE", 1, 0.70);
        var regGol = new ModeloGolResultado("REGRESSAO", 1, 0.68);
        var arvoreRes = new ModeloResultadoPartida("ARVORE", 0, "DERROTA", 0.60, 0.25, 0.15);
        var regRes = new ModeloResultadoPartida("REGRESSAO", 0, "DERROTA", 0.58, 0.27, 0.15);

        ResultadoConsolidado resultado = service.consolidarDecisao(arvoreGol, regGol, arvoreRes, regRes);

        assertEquals(TendenciaOfensiva.DESEMPENHO_INCONSISTENTE, resultado.tendencia());
        assertTrue(resultado.recomendacao().contains("Gol sem Vitória"));
    }

    @Test
    @DisplayName("Unit 4: Deve retornar DESEMPENHO_INCONSISTENTE quando os modelos divergem na predição de gol")
    void deveRetornarDesempenhoInconsistenteQuandoModelosDivergem() {
        var arvoreGol = new ModeloGolResultado("ARVORE", 1, 0.72);
        var regGol = new ModeloGolResultado("REGRESSAO", 0, 0.41);
        var arvoreRes = new ModeloResultadoPartida("ARVORE", 2, "VITORIA", 0.20, 0.25, 0.55);
        var regRes = new ModeloResultadoPartida("REGRESSAO", 1, "EMPATE", 0.30, 0.45, 0.25);

        ResultadoConsolidado resultado = service.consolidarDecisao(arvoreGol, regGol, arvoreRes, regRes);

        assertEquals(TendenciaOfensiva.DESEMPENHO_INCONSISTENTE, resultado.tendencia());
        assertTrue(resultado.recomendacao().contains("VITORIA vs EMPATE"));
    }

    @Test
    @DisplayName("Unit 5: Deve retornar BAIXA_EFETIVIDADE quando ambos os modelos preveem ausência de gol")
    void deveRetornarBaixaEfetividadeQuandoAmbosPreveemZeroGol() {
        var arvoreGol = new ModeloGolResultado("ARVORE", 0, 0.22);
        var regGol = new ModeloGolResultado("REGRESSAO", 0, 0.30);
        var arvoreRes = new ModeloResultadoPartida("ARVORE", 0, "DERROTA", 0.65, 0.25, 0.10);
        var regRes = new ModeloResultadoPartida("REGRESSAO", 0, "DERROTA", 0.60, 0.25, 0.15);

        ResultadoConsolidado resultado = service.consolidarDecisao(arvoreGol, regGol, arvoreRes, regRes);

        assertEquals(TendenciaOfensiva.BAIXA_EFETIVIDADE, resultado.tendencia());
        assertTrue(resultado.recomendacao().contains("Baixa Efetividade Ofensiva"));
    }

    @Test
    @DisplayName("Unit 6: Deve identificar todos os 5 fatores ofensivos quando estatísticas superam os limiares")
    void deveIdentificarTodosOsFatoresOfensivosAcimaDaMedia() {
        var partida = new PartidaRequestDTO(18, 0.65, 500, 9, "mandante");

        List<String> fatores = service.analisarIndicadoresOfensivos(partida);

        assertEquals(5, fatores.size());
        assertTrue(fatores.stream().anyMatch(f -> f.contains("18 chutes")));
        assertTrue(fatores.stream().anyMatch(f -> f.contains("65%")));
        assertTrue(fatores.stream().anyMatch(f -> f.contains("500 passes")));
        assertTrue(fatores.stream().anyMatch(f -> f.contains("9 escanteios")));
        assertTrue(fatores.stream().anyMatch(f -> f.contains("mandante")));
    }

    @Test
    @DisplayName("Unit 7: Deve retornar mensagem padrão quando nenhum indicador ofensivo supera a média")
    void deveRetornarMensagemPadraoQuandoNenhumIndicadorSuperaMedia() {
        var partida = new PartidaRequestDTO(4, 0.35, 250, 2, "visitante");

        List<String> fatores = service.analisarIndicadoresOfensivos(partida);

        assertEquals(1, fatores.size());
        assertEquals("Nenhum indicador ofensivo acima da média identificado", fatores.get(0));
    }
}