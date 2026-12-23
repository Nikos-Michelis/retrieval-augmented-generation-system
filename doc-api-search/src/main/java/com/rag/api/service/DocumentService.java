package com.rag.api.service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.rag.api.model.Document;
import org.springframework.web.multipart.MultipartFile;

public interface DocumentService {

    /** Stores the PDF and returns the new document's id; the document starts PENDING. */
    UUID upload(MultipartFile file);

    List<Document> findLatest();

    Optional<Document> findById(UUID id);
}
