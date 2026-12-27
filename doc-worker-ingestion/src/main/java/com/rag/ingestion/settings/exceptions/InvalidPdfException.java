package com.rag.ingestion.settings.exceptions;

public class InvalidPdfException extends RuntimeException {
    public InvalidPdfException(String message, Throwable throwable) {
        super(message, throwable);
    }
}