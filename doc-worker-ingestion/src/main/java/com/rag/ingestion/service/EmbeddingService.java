package com.rag.ingestion.service;

import java.util.List;
import java.util.Optional;

public interface EmbeddingService {
    Optional<float[]> embed(String question);
    List<float[]> embedAll(List<String> texts);
}
