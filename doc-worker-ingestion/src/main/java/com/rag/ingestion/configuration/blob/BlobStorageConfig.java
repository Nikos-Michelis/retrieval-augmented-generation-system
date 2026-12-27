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

    /** The connection string is only for LocalStack; Azure uses the endpoint and the credential. */
    @Bean
    public BlobServiceClient blobServiceClient(
            @Value("${azure.storage.endpoint}") String endpoint,
            @Value("${azure.storage.connection-string}") String connectionString,
            TokenCredential credential
    ) {
        if (!connectionString.isBlank()) {
            return new BlobServiceClientBuilder().connectionString(connectionString).buildClient();
        }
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