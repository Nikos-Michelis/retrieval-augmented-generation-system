package com.rag.ingestion.settings.exceptions.embedding;

public class EmbeddingMismatchException extends RuntimeException {

    public EmbeddingMismatchException(String message) {
        super(message);
    }
}
