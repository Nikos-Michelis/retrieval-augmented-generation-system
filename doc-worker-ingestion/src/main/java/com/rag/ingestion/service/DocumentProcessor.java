package com.rag.ingestion.service;

import java.util.UUID;

public interface DocumentProcessor {
    void process(UUID id);
    void onFailed(UUID id);
}
