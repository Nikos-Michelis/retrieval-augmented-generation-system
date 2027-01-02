package com.rag.ingestion.settings.exceptions.document;

public enum FailureReason {
    NO_TEXT,
    PASSWORD_PROTECTED,
    CORRUPTED,
    UNSUPPORTED_TYPE,
    FILE_MISSING,
    RECORD_MISSING
}
