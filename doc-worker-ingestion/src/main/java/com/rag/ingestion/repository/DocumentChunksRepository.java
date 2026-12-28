package com.rag.ingestion.repository;

import com.rag.ingestion.model.Document;
import org.springframework.data.jdbc.repository.query.Modifying;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.Repository;
import java.util.UUID;

public interface DocumentChunksRepository extends Repository<Document, UUID> {
    @Modifying
    @Query("""
        INSERT INTO document_chunks (document_id, position, page, section, content, embedding)
        SELECT :documentId, position - 1, page, section, content, CAST(embedding AS vector)
        FROM unnest(:pages, :sections, :contents, :embeddings) 
            WITH ORDINALITY AS chunk (page, section, content, embedding, position)
    """)
    void saveAll(UUID documentId, Integer[] pages, String[] sections, String[] contents, String[] embeddings);

    @Modifying
    @Query("DELETE FROM document_chunks WHERE document_id = :documentId")
    void deleteByDocumentId(UUID documentId);
}
