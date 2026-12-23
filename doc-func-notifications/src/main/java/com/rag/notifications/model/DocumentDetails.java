package com.rag.notifications.model;

import java.time.OffsetDateTime;
import java.util.UUID;

public record DocumentDetails(UUID documentId, String fileName, long sizeBytes, OffsetDateTime uploadedAt) {
}
