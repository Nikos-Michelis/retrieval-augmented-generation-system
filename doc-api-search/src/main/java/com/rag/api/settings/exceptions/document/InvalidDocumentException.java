package com.rag.api.settings.exceptions.document;

import org.springframework.http.HttpStatus;

public class InvalidDocumentException extends DocumentException {

    public InvalidDocumentException(String message) {
        super("Invalid PDF Document", message, HttpStatus.BAD_REQUEST);
    }

    public InvalidDocumentException(String message, Throwable throwable) {
        super("Invalid PDF Document", message, throwable, HttpStatus.BAD_REQUEST);
    }
}