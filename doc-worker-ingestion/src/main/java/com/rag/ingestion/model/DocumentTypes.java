package com.rag.ingestion.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.util.Arrays;

@Getter
@RequiredArgsConstructor
public enum DocumentTypes {
    PDF(".pdf"),
    WORD(".docx"),
    MD(".md");

    private final String extension;

    public static DocumentTypes fromExtension(String extension) {
        return Arrays.stream(values())
                .filter(type -> type.extension.equals(extension))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown document type: " + extension));
    }
}
