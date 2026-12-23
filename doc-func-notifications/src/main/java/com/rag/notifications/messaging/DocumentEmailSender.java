package com.rag.notifications.messaging;

import com.azure.communication.email.EmailClient;
import com.azure.communication.email.models.EmailMessage;
import com.rag.notifications.model.DocumentDetails;
import com.rag.notifications.storage.EmailTemplateStorage;
import lombok.RequiredArgsConstructor;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@RequiredArgsConstructor
public class DocumentEmailSender {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("d MMM yyyy, HH:mm 'UTC'", Locale.ENGLISH);

    private final EmailClient client;
    private final EmailTemplateStorage templates;
    private final String sender;
    private final String recipient;

    public void documentReady(DocumentDetails document, OffsetDateTime finishedAt) {
        send("Your document is ready", "document-ready.html", document, finishedAt);
    }

    public void documentFailed(DocumentDetails document, OffsetDateTime finishedAt) {
        send("Your document could not be processed", "document-failed.html", document, finishedAt);
    }

    /** Throws when the template is missing or Azure rejects the email. It does not wait for the delivery. */
    private void send(String subject, String template, DocumentDetails document, OffsetDateTime finishedAt) {
        String html = templates.load(template)
                .replace("{{documentId}}", document.documentId().toString())
                .replace("{{fileSize}}", formatSize(document.sizeBytes()))
                .replace("{{uploadedAt}}", formatTime(document.uploadedAt()))
                .replace("{{finishedAt}}", formatTime(finishedAt))
                .replace("{{fileName}}", escapeHtml(document.fileName()));

        client.beginSend(new EmailMessage()
                .setSenderAddress(sender)
                .setToRecipients(recipient)
                .setSubject(subject)
                .setBodyHtml(html));
    }

    private static String formatTime(OffsetDateTime time) {
        return time.withOffsetSameInstant(ZoneOffset.UTC).format(TIME);
    }

    private static String formatSize(long bytes) {
        return bytes < 1024 * 1024
                ? Math.max(1, Math.round(bytes / 1024.0)) + " KB"
                : String.format(Locale.ENGLISH, "%.1f MB", bytes / (1024.0 * 1024));
    }

    /** The user chooses the file name, so it must not be able to add HTML to the email. */
    private static String escapeHtml(String text) {
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
}
