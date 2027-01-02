package com.rag.ingestion.service.impl;

import com.rag.ingestion.messaging.publisher.DocumentEventPublisher;
import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.model.Document;
import com.rag.ingestion.model.DocumentStatus;
import com.rag.ingestion.model.DocumentTypes;
import com.rag.ingestion.repository.DocumentSourceRepository;
import com.rag.ingestion.service.BlobCrudService;
import com.rag.ingestion.service.DocumentProcessor;
import com.rag.ingestion.service.DocumentPersistenceService;
import com.rag.ingestion.service.EmbeddingService;
import com.rag.ingestion.settings.exceptions.document.DocumentNotFoundException;
import com.rag.ingestion.settings.exceptions.document.DocumentUnprocessableException;
import com.rag.ingestion.settings.exceptions.document.FailureReason;
import com.rag.ingestion.utils.PdfChunker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class DocumentProcessorImpl implements DocumentProcessor {

    private final DocumentSourceRepository documentSourceRepository;
    private final DocumentPersistenceService documentPersistenceService;
    private final BlobCrudService blobCrudService;
    private final EmbeddingService embeddingService;
    private final DocumentEventPublisher documentEventPublisher;
    private final PdfChunker pdfChunker;

    @Override
    public void process(UUID id, DocumentTypes type) {

        Document document = documentSourceRepository.findById(id)
                .orElseThrow(()-> new DocumentNotFoundException(FailureReason.RECORD_MISSING, "Document not found: " + id));

        if (document.status() == DocumentStatus.READY) {
            documentEventPublisher.documentReady(document);
            return;
        }

        documentPersistenceService.updateStatus(id, DocumentStatus.PROCESSING);

        byte[] content = blobCrudService.download(id, type);
        List<Chunk> chunks = switch (type) {
            case PDF -> pdfChunker.splitIntoOverlappingChunks(content);
            case WORD, MD -> throw new DocumentUnprocessableException(FailureReason.UNSUPPORTED_TYPE, "No reader yet for " + type + " document " + id);
        };

        if (chunks.isEmpty()) {
            throw new DocumentUnprocessableException(FailureReason.NO_TEXT, "No text in document " + id);
        }

        List<float[]> embeddings = embeddingService.embedAll(chunks.stream().map(Chunk::content).toList());

        documentPersistenceService.saveOverlappingChunks(id, chunks, embeddings);
        documentEventPublisher.documentReady(document);
    }

    @Override
    public void onFailed(UUID id) {
        int changedRows = documentPersistenceService.updateStatus(id, DocumentStatus.FAILED);
        if (changedRows == 0 ) return;
        documentSourceRepository.findById(id).ifPresent(documentEventPublisher::documentFailed);
    }
}