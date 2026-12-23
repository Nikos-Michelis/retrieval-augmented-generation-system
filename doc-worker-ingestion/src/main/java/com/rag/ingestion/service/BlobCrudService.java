package com.rag.ingestion.service;

import com.rag.ingestion.model.FileInfo;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

public interface BlobCrudService {
    FileInfo upload(UUID documentId, MultipartFile file, String folder) throws IOException;
    byte[] download(String blobName);
    void delete(String blobName);
}
