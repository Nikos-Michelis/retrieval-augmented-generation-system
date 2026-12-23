package com.rag.ingestion.configuration.blob;

import com.azure.core.credential.TokenCredential;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClient;
import com.azure.storage.blob.BlobServiceClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class BlobStorageConfig {

    @Bean
    public BlobServiceClient blobServiceClient(@Value("${azure.storage.endpoint}") String endpoint, TokenCredential credential) {
        return new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient();
    }

    @Bean
    public BlobContainerClient documentContainer(BlobServiceClient serviceClient, @Value("${azure.storage.container}") String container) {
        return serviceClient.getBlobContainerClient(container);
    }
}