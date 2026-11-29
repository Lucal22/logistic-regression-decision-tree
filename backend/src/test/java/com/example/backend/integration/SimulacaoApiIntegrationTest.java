package com.example.backend.integration;

import com.example.backend.exception.MlServiceUnavailableException;
import com.example.backend.repository.SimulacaoPartidaRepository;
import com.github.tomakehurst.wiremock.WireMockServer;
import com.github.tomakehurst.wiremock.client.WireMock;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SimulacaoApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private SimulacaoPartidaRepository repository;

    private static final WireMockServer wireMockServer = new WireMockServer(0);

    static {
        wireMockServer.start();
    }

    @org.springframework.boot.test.context.TestConfiguration
    static class Http1TestConfig {
        @org.springframework.context.annotation.Bean
        @org.springframework.context.annotation.Primary
        org.springframework.web.client.RestClient testMlRestClient() {
            return org.springframework.web.client.RestClient.builder()
                    .baseUrl(wireMockServer.baseUrl())
                    .requestFactory(new org.springframework.http.client.SimpleClientHttpRequestFactory())
                    .build();
        }
    }

    @DynamicPropertySource
    static void registerProperties(DynamicPropertyRegistry registry) {
        registry.add("ml.api.url", wireMockServer::baseUrl);
        registry.add("spring.datasource.url", () -> "jdbc:h2:mem:testdb_api;DB_CLOSE_DELAY=-1");
        registry.add("spring.datasource.driver-class-name", () -> "org.h2.Driver");
        registry.add("spring.datasource.username", () -> "sa");
        registry.add("spring.datasource.password", () -> "");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "create-drop");
    }

    @AfterAll
    static void stopWireMock() {
        wireMockServer.stop();
    }

    @BeforeEach
    void setUp() {
        wireMockServer.resetAll();
        configureFor("localhost", wireMockServer.port());
        repository.deleteAll();
    }

    @Test
    @DisplayName("Bottom-Up Nível 3 (Topo): Deve executar fluxo completo POST /api/simulacoes -> H2 e listar em GET /api/simulacoes")
    void deveExecutarFluxoCompletoDeSimulacaoEPersistencia() throws Exception {
        stubFor(WireMock.post(urlEqualTo("/predict"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader("Content-Type", "application/json")
                        .withBody("""
                            {
                              "predicaoGol": {
                                "arvoreDecisao": { "modelo": "ARVORE", "classePredicao": 1, "probabilidadeGol": 0.85 },
                                "regressaoLogistica": { "modelo": "REGRESSAO", "classePredicao": 1, "probabilidadeGol": 0.80 }
                              },
                              "predicaoResultado": {
                                "arvoreDecisao": { "modelo": "ARVORE", "classePredicao": 2, "rotulo": "VITORIA", "probabilidadeDerrota": 0.08, "probabilidadeEmpate": 0.12, "probabilidadeVitoria": 0.80 },
                                "regressaoLogistica": { "modelo": "REGRESSAO", "classePredicao": 2, "rotulo": "VITORIA", "probabilidadeDerrota": 0.10, "probabilidadeEmpate": 0.15, "probabilidadeVitoria": 0.75 }
                              }
                            }
                        """)));

        String payloadValido = """
                {
                  "chutes": 17,
                  "posseDeBola": 0.63,
                  "passes": 500,
                  "escanteios": 8,
                  "local": "mandante"
                }
                """;

        mockMvc.perform(post("/api/simulacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadValido))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.tendenciaOfensiva").value("ALTA_EFICIENCIA"));

        assertEquals(1, repository.count());

        mockMvc.perform(get("/api/simulacoes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].tendenciaOfensiva").value("ALTA_EFICIENCIA"));
    }

    @Test
    @DisplayName("Bottom-Up Nível 3 (Validação 400): Deve barrar entrada inválida (posse > 1.0 e chutes negativos)")
    void deveRetornarBadRequestQuandoDadosInvalidos() throws Exception {
        String payloadInvalido = """
                {
                  "chutes": -3,
                  "posseDeBola": 1.5,
                  "passes": 400,
                  "escanteios": 5,
                  "local": "neutro"
                }
                """;

        mockMvc.perform(post("/api/simulacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadInvalido))
                .andExpect(status().isBadRequest());

        assertEquals(0, repository.count());
    }

    @Test
    @DisplayName("Bottom-Up Nível 3 (Falha ML): Deve propagar MlServiceUnavailableException quando Python estiver fora")
    void deveLancarExcecaoQuandoApiPythonIndisponivel() {
        stubFor(WireMock.post(urlEqualTo("/predict"))
                .willReturn(aResponse().withStatus(503)));

        String payloadValido = """
                {
                  "chutes": 12,
                  "posseDeBola": 0.52,
                  "passes": 410,
                  "escanteios": 5,
                  "local": "mandante"
                }
                """;

        ServletException thrown = assertThrows(ServletException.class, () ->
                mockMvc.perform(post("/api/simulacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadValido))
        );

        assertInstanceOf(MlServiceUnavailableException.class, thrown.getCause());
        assertEquals(0, repository.count());
    }

    @Test
    @DisplayName("Bottom-Up Nível 3 (Lote Manual): Deve integrar POST /api/simulacoes/test-manual -> WireMock /test_manual")
    void deveExecutarAvaliacaoEmLoteManual() throws Exception {
        stubFor(WireMock.post(urlEqualTo("/test_manual"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader("Content-Type", "application/json")
                        .withBody("""
                            {
                              "totalPartidas": 2,
                              "predicaoGol": {
                                "arvoreDecisao": { "acuracia": 1.0, "precisao": 1.0, "recall": 1.0, "f1_score": 1.0, "matriz": [[1, 0], [0, 1]] },
                                "regressaoLogistica": { "acuracia": 1.0, "precisao": 1.0, "recall": 1.0, "f1_score": 1.0, "matriz": [[1, 0], [0, 1]] }
                              },
                              "predicaoResultado": {
                                "arvoreDecisao": { "acuracia": 1.0, "precisao": 1.0, "recall": 1.0, "f1_score": 1.0, "matriz": [[1, 0, 0], [0, 0, 0], [0, 0, 1]] },
                                "regressaoLogistica": { "acuracia": 1.0, "precisao": 1.0, "recall": 1.0, "f1_score": 1.0, "matriz": [[1, 0, 0], [0, 0, 0], [0, 0, 1]] }
                              }
                            }
                        """)));

        String payloadLote = """
                {
                  "partidas": [
                    { "chutes": 18, "posseDeBola": 0.65, "passes": 510, "escanteios": 9, "local": "mandante", "marcouGolReal": 1, "resPartida": 2 },
                    { "chutes": 3, "posseDeBola": 0.30, "passes": 220, "escanteios": 1, "local": "visitante", "marcouGolReal": 0, "resPartida": 0 }
                  ]
                }
                """;

        mockMvc.perform(post("/api/simulacoes/test-manual")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadLote))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPartidas").value(2))
                .andExpect(jsonPath("$.predicaoGol.arvoreDecisao.acuracia").value(1.0))
                .andExpect(jsonPath("$.predicaoResultado.regressaoLogistica.f1_score").value(1.0));
    }

    @Test
    @DisplayName("Bottom-Up Nível 3 (Métricas Globais): Deve integrar GET /api/modelos/metricas -> WireMock /metricas")
    void deveConsultarMetricasGlobaisDosModelos() throws Exception {
        stubFor(WireMock.get(urlEqualTo("/metricas"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader("Content-Type", "application/json")
                        .withBody("""
                            {
                              "predicaoGol": {
                                "arvoreDecisao": { "acuracia": 0.70, "precisao": 0.72, "recall": 0.80, "f1_score": 0.76, "matriz": [[250, 200], [160, 606]] },
                                "regressaoLogistica": { "acuracia": 0.71, "precisao": 0.73, "recall": 0.81, "f1_score": 0.77, "matriz": [[260, 190], [150, 616]] }
                              },
                              "predicaoResultado": {
                                "arvoreDecisao": { "acuracia": 0.54, "precisao": 0.52, "recall": 0.54, "f1_score": 0.52, "matriz": [[180, 60, 100], [110, 70, 120], [90, 50, 436]] },
                                "regressaoLogistica": { "acuracia": 0.56, "precisao": 0.54, "recall": 0.56, "f1_score": 0.54, "matriz": [[190, 55, 95], [105, 75, 120], [85, 45, 446]] }
                              }
                            }
                        """)));

        mockMvc.perform(get("/api/modelos/metricas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.predicaoGol.arvoreDecisao.acuracia").value(0.70))
                .andExpect(jsonPath("$.predicaoResultado.regressaoLogistica.acuracia").value(0.56));
    }
}