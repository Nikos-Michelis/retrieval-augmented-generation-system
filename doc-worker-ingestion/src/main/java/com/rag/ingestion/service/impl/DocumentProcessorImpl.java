package com.rag.ingestion.service.impl;

import com.rag.ingestion.client.EmbeddingClient;
import com.rag.ingestion.messaging.publisher.DocumentEventPublisher;
import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.model.Document;
import com.rag.ingestion.model.DocumentStatus;
import com.rag.ingestion.repository.DocumentChunksRepository;
import com.rag.ingestion.repository.DocumentSourceRepository;
import com.rag.ingestion.service.BlobCrudService;
import com.rag.ingestion.service.DocumentProcessor;
import com.rag.ingestion.settings.exceptions.UnprocessableDocumentException;
import com.rag.ingestion.utils.PdfChunker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class DocumentProcessorImpl implements DocumentProcessor {

    private final DocumentSourceRepository documentSourceRepository;
    private final DocumentChunksRepository documentChunksRepository;
    private final BlobCrudService blobCrudService;
    private final DocumentEventPublisher documentEventPublisher;
    private final PdfChunker pdfChunker;
    private final EmbeddingClient embeddingClient;

    @Transactional
    @Override
    public void process(UUID id) {

        Document document = documentSourceRepository.findById(id)
                .orElseThrow(()-> new UnprocessableDocumentException("Document not found: " + id));

        if (document.status() == DocumentStatus.READY) {
            return;
        }

        documentSourceRepository.updateStatus(id, DocumentStatus.PROCESSING);

        byte[] pdf = blobCrudService.download(id + ".pdf");
        List<Chunk> chunks = pdfChunker.split(pdf);
        if (chunks.isEmpty()) {
            throw new UnprocessableDocumentException("No text in document " + id);
        }

        List<List<Float>> embeddings = embeddingClient.embed(chunks.stream().map(Chunk::content).toList());

        if (documentSourceRepository.lockAndGetStatus(id) == DocumentStatus.READY) return;

        documentChunksRepository.deleteByDocumentId(id);
        documentChunksRepository.save(id, chunks, embeddings);
        documentSourceRepository.updateStatus(id, DocumentStatus.READY);

        documentEventPublisher.documentReady(document);
    }

    @Transactional
    @Override
    public void onFailed(UUID id) {
        documentSourceRepository.updateStatus(id, DocumentStatus.FAILED);
        documentSourceRepository.findById(id).ifPresent(documentEventPublisher::documentFailed);
    }
}