package com.rag.api.configuration.ai;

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

    /** The key is only for the OpenAI API in development; Azure uses the credential. */
    @Bean
    public RestClient openAiRestClient(
            @Value("${azure.openai.endpoint}") String endpoint,
            @Value("${azure.openai.api-key}") String apiKey,
            TokenCredential credential
    ) {
        JdkClientHttpRequestFactory requests = new JdkClientHttpRequestFactory();
        requests.setReadTimeout(Duration.ofSeconds(60));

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
