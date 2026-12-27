package com.rag.ingestion.configuration.grid;

import com.azure.core.credential.AzureKeyCredential;
import com.azure.core.credential.TokenCredential;
import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.eventgrid.EventGridPublisherClient;
import com.azure.messaging.eventgrid.EventGridPublisherClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class EventGridConfig {

    /** The key is only for LocalStack; Azure uses the credential. */
    @Bean
    public EventGridPublisherClient<EventGridEvent> eventGridClient(
            @Value("${azure.eventgrid.endpoint}") String endpoint,
            @Value("${azure.eventgrid.key}") String key,
            TokenCredential credential) {
        EventGridPublisherClientBuilder builder = new EventGridPublisherClientBuilder().endpoint(endpoint);
        if (key.isBlank()) {
            builder.credential(credential);
        } else {
            builder.credential(new AzureKeyCredential(key));
        }
        return builder.buildEventGridEventPublisherClient();
    }
}