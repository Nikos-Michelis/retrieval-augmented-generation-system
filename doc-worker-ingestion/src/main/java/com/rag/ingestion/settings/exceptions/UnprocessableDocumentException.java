package com.rag.ingestion.settings.exceptions;

public class UnprocessableDocumentException extends RuntimeException {
    public UnprocessableDocumentException(String message) {
        super(message);
    }

    public UnprocessableDocumentException(String message, Throwable throwable) {
        super(message, throwable);
    }
}