package com.rag.api.service.impl;

import com.rag.api.service.EmbeddingService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class EmbeddingServiceImpl implements EmbeddingService {
    private static final int BATCH = 50;

    private final EmbeddingModel embeddingModel;

    public Optional<float[]> embed(String question) {
        try {
            return Optional.of(embeddingModel.embed(question));
        } catch (RuntimeException e) {
            return Optional.empty();
        }
    }

    public List<float[]> embedAll(List<String> texts) {
        List<float[]> result = new ArrayList<>();
        for (int i = 0; i < texts.size(); i += BATCH) {
            result.addAll(embeddingModel.embed(texts.subList(i, Math.min(i + BATCH, texts.size()))));
        }
        return result;
    }
}
