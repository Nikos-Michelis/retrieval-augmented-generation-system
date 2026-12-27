package com.rag.ingestion.repository;

import com.rag.ingestion.model.Chunk;
import com.rag.ingestion.model.Document;
import org.springframework.data.jdbc.repository.query.Modifying;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.Repository;

import java.util.List;
import java.util.UUID;

public interface DocumentChunksRepository extends Repository<Document, UUID> {

    default void saveAll(UUID documentId, List<Chunk> chunks, List<List<Float>> embeddings) {
        if (chunks.size() != embeddings.size()) {
            throw new IllegalStateException(chunks.size() + " chunks, " + embeddings.size() + " embeddings");
        }
        insertAll(documentId,
                chunks.stream().map(Chunk::page).toArray(Integer[]::new),
                chunks.stream().map(Chunk::section).toArray(String[]::new),
                chunks.stream().map(Chunk::content).toArray(String[]::new),
                embeddings.stream().map(List::toString).toArray(String[]::new));
    }

    /** One INSERT for all chunks: unnest turns the arrays into rows, and position is the row number. */
    @Modifying
    @Query("""
            INSERT INTO document_chunks (document_id, position, page, section, content, embedding)
            SELECT :documentId, position - 1, page, section, content, CAST(embedding AS vector)
            FROM unnest(:pages, :sections, :contents, :embeddings) 
                WITH ORDINALITY AS chunk (page, section, content, embedding, position)
            """)
    void insertAll(UUID documentId, Integer[] pages, String[] sections, String[] contents, String[] embeddings);

    @Modifying
    @Query("DELETE FROM document_chunks WHERE document_id = :documentId")
    void deleteByDocumentId(UUID documentId);
}
