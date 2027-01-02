package com.rag.ingestion.settings.exceptions.document;

import lombok.Getter;

@Getter
public class DocumentException extends RuntimeException {
    private final FailureReason reason;
    private final String title;
    private Throwable throwable;

    public DocumentException(FailureReason reason, String title, String message) {
        super(message);
        this.reason = reason;
        this.title = title;
    }

    public DocumentException(FailureReason reason, String title, String message, Throwable throwable) {
        super(message, throwable);
        this.reason = reason;
        this.title = title;
        this.throwable = throwable;
    }
}