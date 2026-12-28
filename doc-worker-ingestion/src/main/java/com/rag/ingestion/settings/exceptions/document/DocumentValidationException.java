package com.rag.ingestion.settings.exceptions.document;

import org.springframework.http.HttpStatus;

public class DocumentValidationException extends DocumentException {

    public DocumentValidationException(String message) {
        super("Invalid Document", message, HttpStatus.BAD_REQUEST);
    }

    public DocumentValidationException(String message, Throwable throwable) {
        super("Invalid Document", message, throwable, HttpStatus.BAD_REQUEST);
    }
}