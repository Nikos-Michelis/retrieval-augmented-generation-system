package com.rag.ingestion.model;

/** Stored by name: keep in step with the CHECK constraint on document_source.status. */
public enum DocumentStatus {
    PENDING,
    PROCESSING,
    READY,
    FAILED
}
