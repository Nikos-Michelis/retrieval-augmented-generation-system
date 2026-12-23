package com.rag.api.service.impl;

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

    private final DocumentSourceRepository documents;
    private final DocumentStorage storage;

    public DocumentServiceImpl(DocumentSourceRepository documents, DocumentStorage storage) {
        this.documents = documents;
        this.storage = storage;
    }

    /**
     * The row is committed before the upload: BlobCreated can reach the worker within milliseconds,
     * and the worker must find the row. For the same reason, do not add @Transactional here.
     */
    @Override
    public UUID upload(MultipartFile file) {
        try {
            requirePdf(file);
            UUID id = UUID.randomUUID();
            documents.insertPending(id, displayName(file), file.getSize());
            try {
                storage.save(id, file);
            } catch (IOException | RuntimeException e) {
                documents.updateStatus(id, DocumentStatus.FAILED);
                throw e;
            }
            return id;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @Override
    public List<Document> findLatest() {
        return documents.findTop50ByOrderByCreatedAtDesc();
    }

    @Override
    public Optional<Document> findById(UUID id) {
        return documents.findById(id);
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
