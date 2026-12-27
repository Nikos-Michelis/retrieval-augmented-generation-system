package com.rag.ingestion.service;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.model.DocumentStatus;

import java.util.List;
import java.util.UUID;

public interface DocumentPersistenceService {
    int updateStatus(UUID id, DocumentStatus documentStatus);
    void saveChunks(UUID id, List<Chunk> chunks, List<List<Float>> embeddings);
}
