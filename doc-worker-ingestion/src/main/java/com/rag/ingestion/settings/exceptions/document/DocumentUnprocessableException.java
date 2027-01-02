package com.rag.ingestion.settings.exceptions.document;

public class DocumentUnprocessableException extends DocumentException {
    public DocumentUnprocessableException(FailureReason reason, String message) {
        super(reason, "Unprocessable Document", message);
    }

    public DocumentUnprocessableException(FailureReason reason, String message, Throwable throwable) {
        super(reason, "Unprocessable Document", message, throwable);
    }
}