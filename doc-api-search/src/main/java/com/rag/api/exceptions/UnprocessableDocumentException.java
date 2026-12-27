package com.rag.api.exceptions;

public class UnprocessableDocumentException extends RuntimeException {
    public UnprocessableDocumentException(String message) {
        super(message);
    }
}