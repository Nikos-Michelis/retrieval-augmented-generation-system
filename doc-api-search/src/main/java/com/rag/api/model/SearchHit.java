package com.rag.api.model;

import java.util.UUID;

public record SearchHit(UUID documentId, String fileName, int page, String section, String content) {
}
