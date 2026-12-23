package com.rag.api.storage.impl;

import com.rag.api.storage.DocumentStorage;
import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

import com.azure.core.util.Context;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.azure.storage.blob.options.BlobParallelUploadOptions;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class BlobDocumentStorage implements DocumentStorage {

    private final BlobContainerClient container;

    public BlobDocumentStorage(BlobContainerClient container) {
        this.container = container;
    }

    /** The blob is named after the document id, so the worker finds the row from the event alone. */
    @Override
    public void save(UUID id, MultipartFile file) throws IOException {
        try (InputStream content = file.getInputStream()) {
            container.getBlobClient(id + ".pdf").uploadWithResponse(
                    new BlobParallelUploadOptions(content)
                            .setHeaders(new BlobHttpHeaders().setContentType("application/pdf")),
                    null, Context.NONE);
        }
    }
}
