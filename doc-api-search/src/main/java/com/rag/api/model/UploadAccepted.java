package com.rag.api.model;

import java.util.UUID;

public record UploadAccepted(UUID id, String filename, DocumentStatus status) {
}
