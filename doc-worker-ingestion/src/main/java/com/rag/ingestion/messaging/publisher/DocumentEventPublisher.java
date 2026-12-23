package com.rag.ingestion.messaging.publisher;

import com.azure.core.util.BinaryData;
import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.eventgrid.EventGridPublisherClient;
import com.rag.ingestion.model.Document;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class DocumentEventPublisher {

    private final EventGridPublisherClient<EventGridEvent> client;

    public void documentReady(Document document) {
        publish("DocumentReady", document);
    }

    public void documentFailed(Document document) {
        publish("DocumentFailed", document);
    }

    private void publish(String type, Document document) {
        client.sendEvent(new EventGridEvent(
                "/documents/" + document.id(), type,
                BinaryData.fromObject(Map.of(
                        "documentId", document.id().toString(),
                        "fileName", document.fileName(),
                        "sizeBytes", document.sizeBytes(),
                        "uploadedAt", document.createdAt().toString())), "1.0"));
    }
}