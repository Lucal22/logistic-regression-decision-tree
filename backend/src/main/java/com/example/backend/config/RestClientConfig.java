package com.example.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient mlRestClient(@Value("${ml.api.url}") String mlApiUrl) {
        return RestClient.builder()
                .baseUrl(mlApiUrl)
                .build();
    }
}
