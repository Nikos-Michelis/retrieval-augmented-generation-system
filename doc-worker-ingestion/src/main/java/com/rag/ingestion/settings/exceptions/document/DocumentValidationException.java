package com.rag.ingestion.settings.exceptions.document;

public class DocumentValidationException extends DocumentException {

    public DocumentValidationException(FailureReason reason, String message) {
        super(reason, "Invalid Document", message);
    }

    public DocumentValidationException(FailureReason reason, String message, Throwable throwable) {
        super(reason, "Invalid Document", message, throwable);
    }
}