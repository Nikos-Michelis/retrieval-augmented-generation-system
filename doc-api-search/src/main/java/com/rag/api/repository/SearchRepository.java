package com.rag.api.repository;

import com.rag.api.model.Document;
import com.rag.api.model.SearchHit;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.Repository;

import java.util.List;
import java.util.UUID;

public interface SearchRepository extends Repository<Document, UUID> {

    /** @param embedding null means keywords only */
    default List<SearchHit> search(String question, List<Float> embedding) {
        return hybridSearch(question, embedding == null ? null : embedding.toString());   // "[0.1, 0.2]" is pgvector's format
    }

    /**
     * Hybrid search with reciprocal rank fusion: take the best 20 by meaning and the best 20 by words,
     * score each by its position in both lists, keep the best 5.
     */
    @Query("""
            WITH by_meaning AS (
              SELECT id, row_number() OVER (ORDER BY distance) AS rank
              FROM (
                SELECT id, embedding <=> CAST(:embedding AS vector) AS distance
                FROM document_chunks
                WHERE CAST(:embedding AS vector) IS NOT NULL
                ORDER BY embedding <=> CAST(:embedding AS vector)
                LIMIT 20
              ) nearest
            ),
            words AS (
              SELECT CAST(replace(CAST(plainto_tsquery('simple', :question) AS text), ' & ', ' | ') AS tsquery) AS query
            ),
            by_words AS (
              SELECT id, row_number() OVER (ORDER BY score DESC, id) AS rank
              FROM (
                SELECT c.id, ts_rank_cd(c.search, words.query) AS score
                FROM document_chunks c
                CROSS JOIN words
                WHERE c.search @@ words.query
                ORDER BY score DESC, c.id
                LIMIT 20
              ) matching
            ),
            best AS (
              SELECT id, sum(1.0 / (60 + rank)) AS score
              FROM (SELECT * FROM by_meaning UNION ALL SELECT * FROM by_words) ranked
              GROUP BY id
              ORDER BY score DESC, id
              LIMIT 5
            )
            SELECT d.id AS document_id, d.file_name, c.page, c.section, c.content
            FROM best
            JOIN document_chunks c ON c.id = best.id
            JOIN document_source d ON d.id = c.document_id
            ORDER BY best.score DESC, best.id
            """)
    List<SearchHit> hybridSearch(String question, String embedding);
}
