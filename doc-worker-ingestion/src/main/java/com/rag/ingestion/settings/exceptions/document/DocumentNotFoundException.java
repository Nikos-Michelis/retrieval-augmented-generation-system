package com.rag.ingestion.settings.exceptions.document;

public class DocumentNotFoundException extends DocumentException {

    public DocumentNotFoundException(FailureReason reason, String message) {
        super(reason, "Document not found", message);
    }
}