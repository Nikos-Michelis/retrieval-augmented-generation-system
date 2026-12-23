package com.rag.notifications.functionality;

import com.azure.messaging.eventgrid.EventGridEvent;
import com.microsoft.azure.functions.ExecutionContext;
import com.microsoft.azure.functions.annotation.EventGridTrigger;
import com.microsoft.azure.functions.annotation.FunctionName;
import com.rag.notifications.configuration.BlobStorageConfig;
import com.rag.notifications.configuration.EmailConfig;
import com.rag.notifications.messaging.DocumentEmailSender;
import com.rag.notifications.model.DocumentDetails;
import com.rag.notifications.storage.EmailTemplateStorage;
import lombok.RequiredArgsConstructor;

/** Receives DocumentReady and DocumentFailed from Event Grid and sends an email. */
@RequiredArgsConstructor
public class DocumentNotifier {

    private final DocumentEmailSender emailSender;

    public DocumentNotifier() {
        this(new DocumentEmailSender(EmailConfig.emailClient(),
                new EmailTemplateStorage(BlobStorageConfig.templateContainer()),
                System.getenv("EMAIL_SENDER"), System.getenv("EMAIL_RECIPIENT")));
    }

    @FunctionName("document-notifier")
    public void run(@EventGridTrigger(name = "event") String message, ExecutionContext context) {

        EventGridEvent event = EventGridEvent.fromString(message).getFirst();
        context.getLogger().info("Received " + event.getEventType() + " " + event.getSubject());

        switch (event.getEventType()) {
            case "DocumentReady" -> emailSender.documentReady(details(event), event.getEventTime());
            case "DocumentFailed" -> emailSender.documentFailed(details(event), event.getEventTime());
            default -> context.getLogger().warning("Ignored event type: " + event.getEventType());
        }
    }

    private static DocumentDetails details(EventGridEvent event) {
        return event.getData().toObject(DocumentDetails.class);
    }
}
