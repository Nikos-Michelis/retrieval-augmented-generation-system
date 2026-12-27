package com.rag.api.service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.rag.api.model.Document;
import org.springframework.web.multipart.MultipartFile;

public interface DocumentService {

    Document upload(MultipartFile file);
    List<Document> findLatest();
    Optional<Document> findById(UUID id);
}
