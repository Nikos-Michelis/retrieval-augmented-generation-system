package com.rag.ingestion.configuration.ai;

import com.azure.core.credential.TokenCredential;
import com.azure.core.credential.TokenRequestContext;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration(proxyBeanMethods = false)
public class OpenAiConfig {

    private static final TokenRequestContext SCOPE =
            new TokenRequestContext().addScopes("https://ai.azure.com/.default");

    @Bean
    RestClient openAiRestClient(@Value("${azure.openai.endpoint}") String endpoint,
                                TokenCredential credential) {
        JdkClientHttpRequestFactory requests = new JdkClientHttpRequestFactory();
        requests.setReadTimeout(Duration.ofSeconds(60));

        return RestClient.builder()
                .baseUrl(endpoint)
                .requestFactory(requests)
                .requestInterceptor((request, body, execution) -> {
                    request.getHeaders().setBearerAuth(credential.getTokenSync(SCOPE).getToken());
                    return execution.execute(request, body);
                })
                .build();
    }
}