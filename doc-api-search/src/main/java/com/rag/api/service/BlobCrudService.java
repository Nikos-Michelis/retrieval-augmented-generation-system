package com.rag.api.service;

import com.rag.api.model.FileInfo;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

public interface BlobCrudService {
    FileInfo upload(UUID documentId, MultipartFile file) throws IOException;
    byte[] download(String blobName);
    void delete(String blobName);
}
