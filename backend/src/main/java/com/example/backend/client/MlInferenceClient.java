package com.example.backend.client;

import com.example.backend.dto.external.*;
import com.example.backend.exception.MlServiceUnavailableException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
@RequiredArgsConstructor
public class MlInferenceClient {

    private final RestClient mlRestClient;

    public PythonPredictResponse preverPartida(PythonPartidaRequest request) {
        try {
            return mlRestClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(PythonPredictResponse.class);
        } catch (RestClientException ex) {
            throw new MlServiceUnavailableException("Falha ao comunicar com o serviço de ML (/predict)", ex);
        }
    }

    public PythonTesteManualResponse executarTesteManual(PythonTesteManualRequest request) {
        try {
            return mlRestClient.post()
                    .uri("/test_manual")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(PythonTesteManualResponse.class);
        } catch (RestClientException ex) {
            throw new MlServiceUnavailableException("Falha ao comunicar com o serviço de ML (/test_manual)", ex);
        }
    }

    public PythonMetricasResponse obterMetricasGlobais() {
        try {
            return mlRestClient.get()
                    .uri("/metricas")
                    .retrieve()
                    .body(PythonMetricasResponse.class);
        } catch (RestClientException ex) {
            throw new MlServiceUnavailableException("Falha ao comunicar com o serviço de ML (/metricas)", ex);
        }
    }
}