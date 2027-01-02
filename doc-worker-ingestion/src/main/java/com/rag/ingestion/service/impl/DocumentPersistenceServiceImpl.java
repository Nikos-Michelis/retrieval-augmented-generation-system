package com.rag.ingestion.service.impl;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.model.Document;
import com.rag.ingestion.model.DocumentStatus;
import com.rag.ingestion.repository.DocumentChunksRepository;
import com.rag.ingestion.repository.DocumentSourceRepository;
import com.rag.ingestion.service.DocumentPersistenceService;
import com.rag.ingestion.settings.exceptions.document.DocumentNotFoundException;
import com.rag.ingestion.settings.exceptions.document.FailureReason;
import com.rag.ingestion.settings.exceptions.embedding.EmbeddingMismatchException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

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
    public void saveOverlappingChunks(UUID id, List<Chunk> chunks, List<float[]> embeddings) {
        Document document = documentSourceRepository.findDocumentById(id)
                .orElseThrow(() -> new DocumentNotFoundException(FailureReason.RECORD_MISSING, "Document " + id + " is not in the database"));

        if (document.status() == DocumentStatus.READY) return;

        if (chunks.size() != embeddings.size()) {
            throw new EmbeddingMismatchException(chunks.size() + " chunks, " + embeddings.size() + " embeddings");
        }

        Integer[] pages = chunks.stream().map(Chunk::page).toArray(Integer[]::new);
        String[] sections = chunks.stream().map(Chunk::section).toArray(String[]::new);
        String[] content = chunks.stream().map(Chunk::content).toArray(String[]::new);
        String[] convertedEmbeddings = embeddings.stream().map(Arrays::toString).toArray(String[]::new);

        documentChunksRepository.saveAll(id, pages, sections, content, convertedEmbeddings);
        documentSourceRepository.updateStatus(id, DocumentStatus.READY);
    }
}
