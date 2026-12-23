package com.rag.api.configuration.blob;

import com.azure.core.credential.TokenCredential;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClient;
import com.azure.storage.blob.BlobServiceClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class BlobStorageConfig {

    /** The connection string is only for Azurite; Azure uses the endpoint and the credential. */
    @Bean
    public BlobServiceClient blobServiceClient(@Value("${azure.storage.endpoint}") String endpoint,
                                               @Value("${azure.storage.connection-string}") String connectionString,
                                               TokenCredential credential) {
        if (!connectionString.isBlank()) {
            return new BlobServiceClientBuilder().connectionString(connectionString).buildClient();
        }
        return new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient();
    }

    @Bean
    public BlobContainerClient documentContainer(BlobServiceClient serviceClient,
                                                 @Value("${azure.storage.connection-string}") String connectionString,
                                                 @Value("${azure.storage.container}") String container) {
        BlobContainerClient client = serviceClient.getBlobContainerClient(container);
        if (!connectionString.isBlank()) {
            client.createIfNotExists();
        }
        return client;
    }
}
