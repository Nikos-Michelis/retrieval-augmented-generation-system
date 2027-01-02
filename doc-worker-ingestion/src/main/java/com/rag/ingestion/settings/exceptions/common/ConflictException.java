package com.rag.ingestion.settings.exceptions.common;

public class ConflictException extends RuntimeException{
    public ConflictException(String message) { super(message); }
}
