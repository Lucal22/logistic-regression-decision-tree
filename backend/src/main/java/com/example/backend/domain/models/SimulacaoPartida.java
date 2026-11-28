package com.example.backend.domain.models;

import com.example.backend.domain.enums.TendenciaOfensiva;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_simulacoes_partida")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SimulacaoPartida {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer chutes;

    @Column(name = "posse_de_bola", nullable = false)
    private Double posseDeBola;

    @Column(nullable = false)
    private Integer passes;

    @Column(nullable = false)
    private Integer escanteios;

    @Column(nullable = false, length = 20)
    private String local;

    //Gols

    @Column(name = "arvore_classe_predicao", nullable = false)
    private Integer arvoreClassePredicao;

    @Column(name = "arvore_probabilidade_gol", nullable = false)
    private Double arvoreProbabilidadeGol;

    @Column(name = "regressao_classe_predicao", nullable = false)
    private Integer regressaoClassePredicao;

    @Column(name = "regressao_probabilidade_gol", nullable = false)
    private Double regressaoProbabilidadeGol;

    //Resultados

    @Column(name = "arvore_classe_predicao_resultado", nullable = false)
    private Integer arvoreClassePredicaoResultado;

    @Column(name = "arvore_probabilidade_vitoria", nullable = false)
    private Double arvoreProbabilidadeVitoria;

    @Column(name = "arvore_probabilidade_derrota", nullable = false)
    private Double arvoreProbabilidadeDerrota;

    @Column(name = "arvore_probabilidade_empate", nullable = false)
    private Double arvoreProbabilidadeEmpate;

    @Column(name = "regressao_classe_predicao_resultado", nullable = false)
    private Integer regressaoClassePredicaoResultado;

    @Column(name = "regressao_probabilidade_vitoria", nullable = false)
    private Double regressaoProbabilidadeVitoria;

    @Column(name = "regressao_probabilidade_derrota", nullable = false)
    private Double regressaoProbabilidadeDerrota;

    @Column(name = "regressao_probabilidade_empate", nullable = false)
    private Double regressaoProbabilidadeEmpate;

    @Enumerated(EnumType.STRING)
    @Column(name = "tendencia_ofensiva", nullable = false, length = 35)
    private TendenciaOfensiva tendenciaOfensiva;

    @Column(name = "recomendacao_tatica", nullable = false, length = 500)
    private String recomendacaoTatica;

    @Builder.Default
    @Column(name = "data_hora_simulacao", nullable = false)
    private LocalDateTime dataHoraSimulacao = LocalDateTime.now();

    @PrePersist
    public void prePersist() {
        if (this.dataHoraSimulacao == null) {
            this.dataHoraSimulacao = LocalDateTime.now();
        }
    }
}