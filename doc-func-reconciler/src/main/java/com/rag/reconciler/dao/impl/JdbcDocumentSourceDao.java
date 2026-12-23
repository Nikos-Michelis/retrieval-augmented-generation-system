package com.rag.reconciler.dao.impl;

import com.rag.reconciler.dao.DocumentSourceDao;
import com.rag.reconciler.model.Document;
import com.rag.reconciler.model.DocumentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@RequiredArgsConstructor
public class JdbcDocumentSourceDao implements DocumentSourceDao {

    private static final RowMapper<Document> MAPPER = (rs, rowNum) -> new Document(
            rs.getObject("id", UUID.class),
            rs.getString("file_name"),
            rs.getLong("size_bytes"),
            DocumentStatus.valueOf(rs.getString("status")),
            rs.getObject("created_at", OffsetDateTime.class));

    private final JdbcClient jdbc;

    @Override
    public List<Document> updateStuckDocuments() {
        return jdbc.sql("""
                UPDATE document_source
                SET status = :failed
                WHERE id IN (
                    SELECT id FROM document_source
                    WHERE status = :pending AND created_at < now() - INTERVAL '1 hour'
                    FOR UPDATE SKIP LOCKED
                )
                RETURNING *
                """)
                .param("failed", DocumentStatus.FAILED.name())
                .param("pending", DocumentStatus.PENDING.name())
                .query(MAPPER)
                .list();
    }
}
