package com.rag.api.model;

import java.util.UUID;

public record UploadAccepted(UUID id, DocumentStatus status) {
}
