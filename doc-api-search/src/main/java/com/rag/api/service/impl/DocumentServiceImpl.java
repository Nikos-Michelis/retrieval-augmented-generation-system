package com.rag.api.service.impl;

import com.rag.api.exceptions.UnprocessableDocumentException;
import com.rag.api.service.DocumentService;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.rag.api.model.Document;
import com.rag.api.model.DocumentStatus;
import com.rag.api.repository.DocumentSourceRepository;
import com.rag.api.storage.DocumentStorage;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DocumentServiceImpl implements DocumentService {

    private static final byte[] PDF_SIGNATURE = "%PDF-".getBytes(StandardCharsets.US_ASCII);

    private final DocumentSourceRepository documentSourceRepository;
    private final DocumentStorage storage;

    public DocumentServiceImpl(DocumentSourceRepository documentSourceRepository, DocumentStorage storage) {
        this.documentSourceRepository = documentSourceRepository;
        this.storage = storage;
    }

    @Override
    public Document upload(MultipartFile file) {

        if (file.isEmpty() || !(file.getSize() > 0)) throw new UnprocessableDocumentException("Invalid document: The document size should be greater than 0");

        try {
            requirePdf(file);
            Document document = documentSourceRepository.insertRecord(UUID.randomUUID(), displayName(file), file.getSize());
            store(document.id(), file);
            return document;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private void store(UUID id, MultipartFile file) throws IOException {
        try {
            storage.save(id, file);
        } catch (IOException | RuntimeException e) {
            documentSourceRepository.updateStatus(id, DocumentStatus.FAILED);
            throw e;
        }
    }

    @Override
    public List<Document> findLatest() {
        return documentSourceRepository.findTop50ByOrderByCreatedAtDesc();
    }

    @Override
    public Optional<Document> findById(UUID id) {
        return documentSourceRepository.findById(id);
    }

    private static void requirePdf(MultipartFile file) throws IOException {
        try (InputStream content = file.getInputStream()) {
            if (!Arrays.equals(content.readNBytes(PDF_SIGNATURE.length), PDF_SIGNATURE)) {
                throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "The file is not a PDF");
            }
        }
    }

    private static String displayName(MultipartFile file) {
        String name = file.getOriginalFilename();
        return name == null || name.isBlank() ? "document.pdf" : name;
    }
}
