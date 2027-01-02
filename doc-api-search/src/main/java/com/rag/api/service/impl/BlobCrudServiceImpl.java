package com.rag.api.service.impl;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.rag.api.model.FileInfo;
import com.rag.api.service.BlobCrudService;
import com.rag.api.settings.exceptions.document.DocumentNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class BlobCrudServiceImpl implements BlobCrudService {

    private final BlobContainerClient containerClient;

    @Override
    public FileInfo upload(UUID documentId, MultipartFile file) throws IOException {
        String originalName = file.getOriginalFilename();
        String blobName = documentId + ".pdf";

        log.info("Uploading file: {} as blob: {}", originalName, blobName);

        BlobClient blobClient = containerClient.getBlobClient(blobName);

        blobClient.upload(file.getInputStream(), file.getSize(), true);

        blobClient.setHttpHeaders(
                new BlobHttpHeaders()
                        .setContentType(file.getContentType()));

        log.info("File uploaded successfully: {}", blobName);

        return new FileInfo(blobName, originalName, file.getSize(), blobClient.getBlobUrl());    }

    @Override
    public byte[] download(String name) {
        log.info("Downloading blob: {}", name);

        BlobClient blobClient = containerClient.getBlobClient(name);

        if (!blobClient.exists()) {
            throw new DocumentNotFoundException("File not found: " + name);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        blobClient.downloadStream(outputStream);
        return outputStream.toByteArray();
    }

    @Override
    public void delete(String name) {

    }
}
