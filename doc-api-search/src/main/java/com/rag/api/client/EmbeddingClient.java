package com.rag.api.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** Same as the worker's client: questions and chunks must be embedded by the same model. */
@Component
public class EmbeddingClient {

    private static final int BATCH = 50;

    private final String deployment;
    private final String path;
    private final RestClient http;

    public EmbeddingClient(
            RestClient openAiRestClient,
            @Value("${azure.openai.embedding-deployment}") String deployment,
            @Value("${azure.openai.embedding-path}") String path
    ) {
        this.http = openAiRestClient;
        this.deployment = deployment;
        this.path = path;
    }

    public List<List<Float>> embed(List<String> texts) {
        List<List<Float>> result = new ArrayList<>();
        for (int i = 0; i < texts.size(); i += BATCH) {
            result.addAll(embedBatch(texts.subList(i, Math.min(i + BATCH, texts.size()))));
        }
        return result;
    }

    private List<List<Float>> embedBatch(List<String> batch) {
        EmbeddingResponse response = http.post()
                .uri(path)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("model", deployment, "input", batch))
                .retrieve()
                .body(EmbeddingResponse.class);
        return Objects.requireNonNull(response, "Empty response from Azure OpenAI")
                .data().stream().map(EmbeddingResponse.Item::embedding).toList();
    }

    record EmbeddingResponse(List<Item> data) {
        record Item(List<Float> embedding) {
        }
    }
}