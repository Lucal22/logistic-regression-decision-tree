package com.example.backend.integration;

import com.example.backend.client.MlInferenceClient;
import com.example.backend.domain.enums.TendenciaOfensiva;
import com.example.backend.domain.models.SimulacaoPartida;
import com.example.backend.dto.request.PartidaRequestDTO;
import com.example.backend.dto.response.SimulacaoResponseDTO;
import com.example.backend.exception.MlServiceUnavailableException;
import com.example.backend.repository.SimulacaoPartidaRepository;
import com.example.backend.service.AnaliseTaticaService;
import com.example.backend.service.SimulacaoService;
import com.github.tomakehurst.wiremock.WireMockServer;
import com.github.tomakehurst.wiremock.client.WireMock;
import org.junit.jupiter.api.*;
import org.springframework.web.client.RestClient;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SimulacaoMlIntegrationTest {

    private static WireMockServer wireMockServer;
    private SimulacaoService simulacaoService;

    @BeforeAll
    static void startWireMock() {
        wireMockServer = new WireMockServer(0);
        wireMockServer.start();
        configureFor("localhost", wireMockServer.port());
    }

    @AfterAll
    static void stopWireMock() {
        wireMockServer.stop();
    }

    @BeforeEach
    void setUp() {
        wireMockServer.resetAll();
        RestClient restClient = RestClient.builder()
                .baseUrl(wireMockServer.baseUrl())
                .requestFactory(new SimpleClientHttpRequestFactory())
                .build();

        MlInferenceClient mlClient = new MlInferenceClient(restClient);
        AnaliseTaticaService analiseService = new AnaliseTaticaService();
        SimulacaoPartidaRepository repositoryMock = mock(SimulacaoPartidaRepository.class);

        when(repositoryMock.save(any(SimulacaoPartida.class))).thenAnswer(inv -> {
            SimulacaoPartida s = inv.getArgument(0);
            s.setId(99L);
            return s;
        });



        simulacaoService = new SimulacaoService(mlClient, repositoryMock, analiseService);
    }

    @Test
    @DisplayName("Bottom-Up Nível 2 (Meio): Deve integrar SimulacaoService + RestClient com WireMock simulando FastAPI /predict")
    void deveIntegrarServiceEClientComWireMock() {
        stubFor(WireMock.post(urlEqualTo("/predict"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader("Content-Type", "application/json")
                        .withBody("""
                            {
                              "predicaoGol": {
                                "arvoreDecisao": { "modelo": "ARVORE", "classePredicao": 1, "probabilidadeGol": 0.82 },
                                "regressaoLogistica": { "modelo": "REGRESSAO", "classePredicao": 1, "probabilidadeGol": 0.78 }
                              },
                              "predicaoResultado": {
                                "arvoreDecisao": { "modelo": "ARVORE", "classePredicao": 2, "rotulo": "VITORIA", "probabilidadeDerrota": 0.10, "probabilidadeEmpate": 0.15, "probabilidadeVitoria": 0.75 },
                                "regressaoLogistica": { "modelo": "REGRESSAO", "classePredicao": 2, "rotulo": "VITORIA", "probabilidadeDerrota": 0.12, "probabilidadeEmpate": 0.18, "probabilidadeVitoria": 0.70 }
                              }
                            }
                        """)));

        PartidaRequestDTO request = new PartidaRequestDTO(18, 0.64, 520, 9, "mandante");
        SimulacaoResponseDTO response = simulacaoService.simularPartida(request);

        assertEquals(99L, response.id());
        assertEquals(TendenciaOfensiva.ALTA_EFICIENCIA, response.tendenciaOfensiva());
        verify(postRequestedFor(urlEqualTo("/predict"))
                .withRequestBody(matchingJsonPath("$.posse_de_bola", equalTo("0.64"))));
    }

    @Test
    @DisplayName("Bottom-Up Nível 2 (Meio - Falha): Deve lançar MlServiceUnavailableException quando FastAPI retornar 500")
    void deveLancarExcecaoQuandoFastApiRetornarErro500() {
        stubFor(WireMock.post(urlEqualTo("/predict"))
                .willReturn(aResponse().withStatus(500)));

        PartidaRequestDTO request = new PartidaRequestDTO(10, 0.50, 400, 4, "visitante");

        assertThrows(MlServiceUnavailableException.class, () -> simulacaoService.simularPartida(request));
    }
}