package com.example.backend.integration;

import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.domain.models.SimulacaoPartida;
import com.example.backend.repository.SimulacaoPartidaRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class SimulacaoPartidaRepositoryTest {

    @Autowired
    private SimulacaoPartidaRepository repository;

    @Test
    @DisplayName("Bottom-Up Nível 1 (Base): Deve persistir e consultar simulações ordenadas por data no H2")
    void deveSalvarEConsultarSimulacoesOrdenadasPorDataDesc() {
        SimulacaoPartida antiga = SimulacaoPartida.builder()
                .chutes(6).posseDeBola(0.40).passes(300).escanteios(2).local("visitante")
                .arvoreClassePredicao(0).arvoreProbabilidadeGol(0.25)
                .regressaoClassePredicao(0).regressaoProbabilidadeGol(0.30)
                .arvoreClassePredicaoResultado(0).arvoreProbabilidadeVitoria(0.15).arvoreProbabilidadeDerrota(0.60).arvoreProbabilidadeEmpate(0.25)
                .regressaoClassePredicaoResultado(0).regressaoProbabilidadeVitoria(0.20).regressaoProbabilidadeDerrota(0.55).regressaoProbabilidadeEmpate(0.25)
                .tendenciaOfensiva(TendenciaOfensiva.BAIXA_EFETIVIDADE)
                .recomendacaoTatica("Aumentar presença na área.")
                .dataHoraSimulacao(LocalDateTime.now().minusHours(2))
                .build();

        SimulacaoPartida recente = SimulacaoPartida.builder()
                .chutes(17).posseDeBola(0.64).passes(510).escanteios(8).local("mandante")
                .arvoreClassePredicao(1).arvoreProbabilidadeGol(0.84)
                .regressaoClassePredicao(1).regressaoProbabilidadeGol(0.79)
                .arvoreClassePredicaoResultado(2).arvoreProbabilidadeVitoria(0.75).arvoreProbabilidadeDerrota(0.10).arvoreProbabilidadeEmpate(0.15)
                .regressaoClassePredicaoResultado(2).regressaoProbabilidadeVitoria(0.70).regressaoProbabilidadeDerrota(0.12).regressaoProbabilidadeEmpate(0.18)
                .tendenciaOfensiva(TendenciaOfensiva.ALTA_EFICIENCIA)
                .recomendacaoTatica("Manter agressividade ofensiva.")
                .dataHoraSimulacao(LocalDateTime.now())
                .build();

        repository.saveAll(List.of(antiga, recente));

        List<SimulacaoPartida> historico = repository.findAllByOrderByDataHoraSimulacaoDesc();

        assertEquals(2, historico.size());
        assertNotNull(historico.get(0).getId());
        assertEquals(TendenciaOfensiva.ALTA_EFICIENCIA, historico.get(0).getTendenciaOfensiva());
        assertEquals(TendenciaOfensiva.BAIXA_EFETIVIDADE, historico.get(1).getTendenciaOfensiva());
    }
}