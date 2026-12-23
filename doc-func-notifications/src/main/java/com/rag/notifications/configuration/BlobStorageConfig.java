package com.rag.notifications.configuration;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobContainerClientBuilder;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class BlobStorageConfig {

    private static final BlobContainerClient TEMPLATE_CONTAINER = createClient();

    public static BlobContainerClient templateContainer() {
        return TEMPLATE_CONTAINER;
    }

    private static BlobContainerClient createClient() {
        return new BlobContainerClientBuilder()
                .endpoint(System.getenv("STORAGE_ENDPOINT"))
                .containerName(System.getenv("EMAIL_TEMPLATE_CONTAINER"))
                .credential(new DefaultAzureCredentialBuilder().build())
                .buildClient();
    }
}
