package com.rag.reconciler.messaging;

import com.azure.core.util.BinaryData;
import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.eventgrid.EventGridPublisherClient;
import com.rag.reconciler.model.Document;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.Map;

@RequiredArgsConstructor
public class DocumentEventPublisher {

    private final EventGridPublisherClient<EventGridEvent> client;

    public void documentsFailed(List<Document> documents) {
        client.sendEvents(documents.stream()
                .map(document -> event("DocumentFailed", document))
                .toList());
    }

    private static EventGridEvent event(String type, Document document) {
        return new EventGridEvent(
                "/documents/" + document.id(), type,
                BinaryData.fromObject(Map.of(
                        "documentId", document.id().toString(),
                        "fileName", document.fileName(),
                        "sizeBytes", document.sizeBytes(),
                        "uploadedAt", document.createdAt().toString())), "1.0");
    }
}
