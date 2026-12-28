package com.rag.api.configuration.ai;

import com.azure.core.credential.TokenCredential;
import com.azure.core.credential.TokenRequestContext;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.time.Duration;

@Configuration(proxyBeanMethods = false)
public class OpenAiConfig {

    private static final TokenRequestContext SCOPE =
            new TokenRequestContext().addScopes("https://ai.azure.com/.default");

    @Bean
    public RestClient openAiRestClient(
            @Value("${azure.openai.endpoint}") String endpoint,
            @Value("${azure.openai.api-key}") String apiKey,
            TokenCredential credential
    ) {
        HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
        JdkClientHttpRequestFactory requests = new JdkClientHttpRequestFactory(http);
        requests.setReadTimeout(Duration.ofSeconds(5));

        return RestClient.builder()
                .baseUrl(endpoint)
                .requestFactory(requests)
                .requestInterceptor((request, body, execution) -> {
                    String token = apiKey.isBlank() ? credential.getTokenSync(SCOPE).getToken() : apiKey;
                    request.getHeaders().setBearerAuth(token);
                    return execution.execute(request, body);
                })
                .build();
    }
}
