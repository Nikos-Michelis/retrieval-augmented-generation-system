package com.rag.ingestion.repository;

import com.rag.ingestion.model.Document;
import com.rag.ingestion.model.DocumentStatus;
import org.springframework.data.jdbc.repository.query.Modifying;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.relational.core.sql.LockMode;
import org.springframework.data.relational.repository.Lock;
import org.springframework.data.repository.CrudRepository;

import java.util.Optional;
import java.util.UUID;

public interface DocumentSourceRepository extends CrudRepository<Document, UUID> {

    @Lock(LockMode.PESSIMISTIC_WRITE)
    Optional<Document> findDocumentById(UUID id);

    @Modifying
    @Query("UPDATE document_source SET status = :status WHERE id = :id AND status <> 'READY'")
    int updateStatus(UUID id, DocumentStatus status);
}
