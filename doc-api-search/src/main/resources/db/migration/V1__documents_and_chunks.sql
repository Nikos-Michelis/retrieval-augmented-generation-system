-- In Azure, allow "vector" in the azure.extensions server parameter first.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_source (
  id         uuid        PRIMARY KEY,
  owner_id   text,                      -- empty until Entra ID is added
  file_name  text        NOT NULL,
  size_bytes bigint      NOT NULL,
  status     text        NOT NULL DEFAULT 'PENDING'
             CHECK (status IN ('PENDING', 'PROCESSING', 'READY', 'FAILED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Written by the worker, read by the search.
CREATE TABLE document_chunks (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  document_id uuid         NOT NULL REFERENCES document_source (id) ON DELETE CASCADE,
  position    int          NOT NULL,
  page        int          NOT NULL,
  section     text,
  content     text         NOT NULL,
  embedding   vector(1536) NOT NULL,    -- text-embedding-3-small
  search      tsvector     GENERATED ALWAYS AS (to_tsvector('simple', content)) STORED,
  UNIQUE (document_id, position)        -- a duplicate message cannot store a chunk twice
);

CREATE INDEX document_chunks_embedding_idx ON document_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX document_chunks_search_idx ON document_chunks USING gin (search);
