package com.rag.ingestion.messaging.consumer;

import com.azure.messaging.eventgrid.EventGridEvent;
import com.azure.messaging.servicebus.ServiceBusReceivedMessage;
import com.azure.messaging.servicebus.ServiceBusReceivedMessageContext;
import com.azure.messaging.servicebus.models.DeadLetterOptions;
import com.azure.spring.messaging.servicebus.implementation.core.annotation.ServiceBusListener;
import com.azure.spring.messaging.servicebus.support.ServiceBusMessageHeaders;
import com.rag.ingestion.model.DocumentTypes;
import com.rag.ingestion.service.DocumentProcessor;
import com.rag.ingestion.settings.exceptions.document.DocumentNotFoundException;
import com.rag.ingestion.settings.exceptions.document.DocumentUnprocessableException;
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
            @Header(ServiceBusMessageHeaders.RECEIVED_MESSAGE_CONTEXT)
            ServiceBusReceivedMessageContext context
    ) {
        Optional<BlobName> blobName = getBlobName(message);
        if (blobName.isEmpty()) {
            context.deadLetter(new DeadLetterOptions().setDeadLetterReason("UnreadableMessage"));
            return;
        }

        UUID id = blobName.get().id();

        try {
            processor.process(id, blobName.get().type());
            context.complete();
        } catch (DocumentUnprocessableException | DocumentNotFoundException e) {
            log.warn("Document {} cannot be processed: {}", id, e.getReason(), e);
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

    private Optional<BlobName> getBlobName(ServiceBusReceivedMessage message) {
        try {
            return Optional.of(parseBlobName(message));
        } catch (RuntimeException e) {
            log.error("Unreadable message {}", message.getMessageId(), e);
            return Optional.empty();
        }
    }

    /** Subject: /blobServices/default/containers/documents/blobs/{documentId}{extension} */
    private static BlobName parseBlobName(ServiceBusReceivedMessage message) {
        String subject = EventGridEvent.fromString(message.getBody().toString()).getFirst().getSubject();
        String file = subject.substring(subject.lastIndexOf('/') + 1);
        int dot = file.lastIndexOf('.');
        return new BlobName(UUID.fromString(file.substring(0, dot)), DocumentTypes.fromExtension(file.substring(dot)));
    }

    private record BlobName(UUID id, DocumentTypes type) {
    }
}