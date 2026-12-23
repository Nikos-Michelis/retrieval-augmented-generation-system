package com.rag.notifications.storage;

import com.azure.storage.blob.BlobContainerClient;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class EmailTemplateStorage {

    private final BlobContainerClient container;

    public String load(String name) {
        return container.getBlobClient(name).downloadContent().toString();
    }
}
