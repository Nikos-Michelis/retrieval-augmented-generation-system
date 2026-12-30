package com.rag.api.dto;

import com.rag.api.model.DocumentStatus;

import java.util.UUID;

public record UploadResponse(UUID id, String filename, DocumentStatus status) {
}
