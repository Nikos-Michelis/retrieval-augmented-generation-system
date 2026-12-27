package com.rag.ingestion.messaging.consumer;

import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.servicebus.ServiceBusReceivedMessage;
import com.azure.messaging.servicebus.ServiceBusReceivedMessageContext;
import com.azure.messaging.servicebus.models.DeadLetterOptions;
import com.azure.spring.messaging.servicebus.implementation.core.annotation.ServiceBusListener;
import com.azure.spring.messaging.servicebus.support.ServiceBusMessageHeaders;
import com.rag.ingestion.service.DocumentProcessor;
import com.rag.ingestion.settings.exceptions.UnprocessableDocumentException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
@Slf4j
@RequiredArgsConstructor
public class DocumentMessageHandler {

    private static final int MAX_DELIVERIES = 10;
    private final DocumentProcessor processor;

    @ServiceBusListener(destination = "${azure.servicebus.queue}", concurrency = "1")
    public void onMessage(
            ServiceBusReceivedMessage message,
            @Header(ServiceBusMessageHeaders.RECEIVED_MESSAGE_CONTEXT) ServiceBusReceivedMessageContext context
    ) {
        Optional<UUID> documentId = getDocumentId(message);
        if (documentId.isEmpty()) {
            context.deadLetter(new DeadLetterOptions().setDeadLetterReason("UnreadableMessage"));
            return;
        }

        UUID id = documentId.get();

        try {
            processor.process(id);
            context.complete();
        } catch (UnprocessableDocumentException e) {
            processor.onFailed(id);
            context.complete();
        } catch (RuntimeException e) {
            log.warn("Document {} failed, delivery {}", id, message.getDeliveryCount(), e);
            if (message.getDeliveryCount() >= MAX_DELIVERIES - 1) {
                processor.onFailed(id);
                context.deadLetter(new DeadLetterOptions().setDeadLetterReason("ProcessingFailed"));
            }
        }
    }

    private Optional<UUID> getDocumentId(ServiceBusReceivedMessage message) {
        try {
            return Optional.of(buildDocumentId(message));
        } catch (RuntimeException e) {
            log.error("Unreadable message {}", message.getMessageId(), e);
            return Optional.empty();
        }
    }

    /** Subject: /blobServices/default/containers/documents/blobs/{buildDocumentId}.pdf */
    private static UUID buildDocumentId(ServiceBusReceivedMessage message) {
        String subject = EventGridEvent.fromString(message.getBody().toString()).getFirst().getSubject();
        String file = subject.substring(subject.lastIndexOf('/') + 1);
        return UUID.fromString(file.replace(".pdf", ""));
    }
}