package com.rag.reconciler.model;

import java.time.OffsetDateTime;
import java.util.UUID;

public record Document(UUID id, String fileName, long sizeBytes, DocumentStatus status, OffsetDateTime createdAt) {
}
