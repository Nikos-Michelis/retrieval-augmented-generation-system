package com.rag.ingestion.service.impl;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.rag.ingestion.model.DocumentTypes;
import com.rag.ingestion.model.FileInfo;
import com.rag.ingestion.service.BlobCrudService;
import com.rag.ingestion.settings.exceptions.document.DocumentNotFoundException;
import com.rag.ingestion.settings.exceptions.document.FailureReason;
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
    public FileInfo upload(UUID documentId, MultipartFile file, String folder) throws IOException {
        String originalName = file.getOriginalFilename();
        String blobName = folder + "/" + documentId + ".pdf";

        log.info("Uploading file: {} as blob: {}", originalName, blobName);

        BlobClient blobClient = containerClient.getBlobClient(blobName);

        blobClient.upload(file.getInputStream(), file.getSize(), true);

        blobClient.setHttpHeaders(
                new BlobHttpHeaders()
                        .setContentType(file.getContentType()));

        log.info("File uploaded successfully: {}", blobName);

        return new FileInfo(blobName, originalName, file.getSize(), blobClient.getBlobUrl());    }

    @Override
    public byte[] download(UUID documentId, DocumentTypes type) {
        String name = documentId + type.getExtension();
        log.info("Downloading blob: {}", name);

        BlobClient blobClient = containerClient.getBlobClient(name);

        if (!blobClient.exists()) {
            throw new DocumentNotFoundException(FailureReason.FILE_MISSING, "File not found: " + name);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        blobClient.downloadStream(outputStream);
        return outputStream.toByteArray();
    }

    @Override
    public void delete(String name) {

    }
}
