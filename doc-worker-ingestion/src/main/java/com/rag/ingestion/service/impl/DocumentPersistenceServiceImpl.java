package com.rag.ingestion.service.impl;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.model.DocumentStatus;
import com.rag.ingestion.repository.DocumentChunksRepository;
import com.rag.ingestion.repository.DocumentSourceRepository;
import com.rag.ingestion.service.DocumentPersistenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/** Its own class on purpose: @Transactional is ignored when a method is called from inside the same class. */
@Service
@RequiredArgsConstructor
public class DocumentPersistenceServiceImpl implements DocumentPersistenceService {

    private final DocumentSourceRepository documentSourceRepository;
    private final DocumentChunksRepository documentChunksRepository;

    @Override
    public int updateStatus(UUID id, DocumentStatus documentStatus) {
        return documentSourceRepository.updateStatus(id, documentStatus);
    }

    @Transactional
    @Override
    public void saveChunks(UUID id, List<Chunk> chunks, List<List<Float>> embeddings) {
        if (documentSourceRepository.lockAndGetStatus(id) == DocumentStatus.READY) return;

        documentChunksRepository.saveAll(id, chunks, embeddings);
        documentSourceRepository.updateStatus(id, DocumentStatus.READY);
    }
}
