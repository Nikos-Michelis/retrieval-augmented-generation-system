package com.rag.ingestion.configuration.grid;

import com.azure.core.credential.TokenCredential;
import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.eventgrid.EventGridPublisherClient;
import com.azure.messaging.eventgrid.EventGridPublisherClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class EventGridConfig {

    @Bean
    public EventGridPublisherClient<EventGridEvent> eventGridClient(
            @Value("${azure.eventgrid.endpoint}") String endpoint,
            TokenCredential credential) {
        return new EventGridPublisherClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildEventGridEventPublisherClient();
    }
}