package com.rag.ingestion.model;

public record FileInfo(
        String blobName,
        String fileName,
        long size,
        String url) {
}