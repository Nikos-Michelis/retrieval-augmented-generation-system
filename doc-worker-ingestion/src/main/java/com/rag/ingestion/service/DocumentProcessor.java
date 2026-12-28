package com.rag.ingestion.service;

import com.rag.ingestion.model.DocumentTypes;

import java.util.UUID;

public interface DocumentProcessor {
    void process(UUID id, DocumentTypes type);
    void onFailed(UUID id);
}
