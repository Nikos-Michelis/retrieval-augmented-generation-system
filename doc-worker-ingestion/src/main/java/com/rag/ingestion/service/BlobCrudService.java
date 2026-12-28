package com.rag.ingestion.service;

import com.rag.ingestion.model.DocumentTypes;
import com.rag.ingestion.model.FileInfo;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

public interface BlobCrudService {
    FileInfo upload(UUID documentId, MultipartFile file, String folder) throws IOException;
    byte[] download(UUID documentId, DocumentTypes type);
    void delete(String blobName);
}
