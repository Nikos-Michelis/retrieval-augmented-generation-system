package com.rag.ingestion.model;

/** section is null when the text has no heading before it. */
public record Chunk(int page, String section, String content) {
}
