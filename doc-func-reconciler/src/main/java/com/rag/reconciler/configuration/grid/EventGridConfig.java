package com.rag.reconciler.configuration.grid;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.eventgrid.EventGridPublisherClient;
import com.azure.messaging.eventgrid.EventGridPublisherClientBuilder;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class EventGridConfig {

    private static final EventGridPublisherClient<EventGridEvent> CLIENT = createClient();

    public static EventGridPublisherClient<EventGridEvent> eventGridClient() {
        return CLIENT;
    }

    private static EventGridPublisherClient<EventGridEvent> createClient() {
        return new EventGridPublisherClientBuilder()
                .endpoint(System.getenv("EVENTGRID_TOPIC_ENDPOINT"))
                .credential(new DefaultAzureCredentialBuilder().build())
                .buildEventGridEventPublisherClient();
    }
}
