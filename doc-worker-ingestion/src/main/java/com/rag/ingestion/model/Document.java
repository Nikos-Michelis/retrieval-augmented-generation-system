package com.rag.ingestion.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Table("document_source")
public record Document(@Id UUID id, String fileName, long sizeBytes, DocumentStatus status, OffsetDateTime createdAt) {
}
