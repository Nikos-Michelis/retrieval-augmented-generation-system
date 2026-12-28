package com.rag.ingestion.settings.exceptions.document;

import org.springframework.http.HttpStatus;

public class DocumentUnprocessableException extends DocumentException {
    public DocumentUnprocessableException(String message) {
        super("Unprocessable Document", message, HttpStatus.UNPROCESSABLE_CONTENT);
    }

    public DocumentUnprocessableException(String message, Throwable throwable) {
        super("Unprocessable Document", message, throwable, HttpStatus.UNPROCESSABLE_CONTENT);
    }
}