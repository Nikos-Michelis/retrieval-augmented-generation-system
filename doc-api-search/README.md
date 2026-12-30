# doc-api-search

| Request | Answer |
|---|---|
| `POST /api/v1/documents` (multipart, field `file`) | 202, the PDF is in Blob Storage and waits for the worker |
| `GET /api/v1/documents`, `GET /api/v1/documents/{id}` | Status: PENDING, PROCESSING, READY, FAILED |
| `GET /api/v1/search/passages?q=...` | The 5 best passages, with file, page and section |
| `POST /api/v1/search/answers` (JSON, field `question`) | An answer from the AI model, with its sources and the passages |

## Run it

    docker compose up --build
    curl -i -F "file=@book.pdf" localhost:8080/api/v1/documents
    curl localhost:8080/api/v1/documents

Documents stay `PENDING` and search returns `[]` until the worker exists.
Without `OPENAI_ENDPOINT`, search uses keywords only.

## Settings in Azure

| Variable | Value |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `DB_URL` | `jdbc:postgresql://<server>.postgres.database.azure.com:5432/docsearch?sslmode=require` |
| `DB_USER`, `DB_PASSWORD` | The password as a Container Apps secret from Key Vault |
| `STORAGE_ENDPOINT` | `https://<account>.blob.core.windows.net`, no connection string |
| `OPENAI_ENDPOINT` | `https://<resource>.openai.azure.com` |
| `OPENAI_EMBEDDING_DEPLOYMENT` | Your deployment name |
| `AZURE_CLIENT_ID` | Only with a user-assigned managed identity |
