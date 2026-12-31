# Retrieval-Augmented Generation System on Azure

The RAG System is an internal tool that enables company employees to find information in PDF documents by asking questions in natural language. Organizations hold much of their knowledge in lengthy documents such as policies, manuals, contracts and reports. Locating a single detail requires knowing which file contains it and reading through its content, while a conventional keyword search succeeds only when the user enters the same words as the document.

The system addresses this problem through Retrieval-Augmented Generation (RAG). It first retrieves the passages that are most relevant to the question, based on both their meaning and their wording, and then provides them to an AI model, which formulates an answer from those passages only. For example, the question "How many days can I work from home?" can be matched to a policy stating that "remote work is limited to two days per week", although the wording differs. Each answer includes its sources, namely the file, page and section, so that employees can verify the information.

Employees upload documents in PDF format, up to 50 MB each. Processing takes place in the background, and the status of each document can be followed at any time. An email notification is sent when a document is ready for use or could not be processed. Documents must contain selectable text, as scanned pages are not supported.

Access is restricted to company employees. For this reason, authentication is based on a Microsoft Entra ID workforce tenant, the organization's own employee directory, which allows users to sign in with their existing work accounts.

![Architecture diagram](docs/architecture/infra/rag-system-v1.0.0.drawio.png)

## Modules

| Module | Name in the diagram | What it does |
|---|---|---|
| `doc-api-search` | document-api | Receives uploads, shows their status and searches |
| `doc-worker-ingestion` | document-worker | Splits PDFs into chunks and saves their embeddings |
| `doc-func-reconciler` | Reconciliation | Every 10 minutes, marks stuck documents as `FAILED` |
| `doc-func-notifications` | Notifications | Sends an email when a document is ready or failed |

## How to read the diagram

The letter shows the flow and the number shows the order:

- **U**: upload flow
- **Q**: question flow
- **A**: authentication flow

The arrow colors are explained in the diagram's legend.

## Upload flow

The API answers immediately and the slow work happens in the background.

**From the browser to the queue**

| Step | What happens |
|---|---|
| U1 | The user uploads a PDF. |
| U2 | The API creates a record in PostgreSQL with status `PENDING`. The record comes first, so the worker always finds it. |
| U3 | The API saves the file in Blob Storage, named after the document ID. |
| U4 | The API returns `202 Accepted`. The browser asks again until the status is `READY` or `FAILED`. |
| U5, U6 | Blob Storage raises `BlobCreated`, and Event Grid pushes it to the Service Bus queue. |

**From the queue to the email**

| Step | What happens |
|---|---|
| U7 | KEDA sees the message and starts a worker, even from zero. The message stays locked while the worker uses it. |
| U8, U8.1 | The worker reads the record from PostgreSQL and the PDF from Blob Storage. |
| U9 | It splits the text into chunks and gets an embedding for each one. |
| U9.1 | In one transaction, it deletes the old chunks, saves the new ones and sets the status to `READY`. |
| U9.2 | It publishes `DocumentReady` or `DocumentFailed`, and only then completes the message. A crash cannot lose the event. |
| U10 | Event Grid pushes the event to the notification function. |
| U11, U12 | The function fills in the HTML template and sends the email through Azure Communication Services. |
| U11.1 | It can also post to Slack, Discord or Teams. |

**Stuck documents**

| Step | What happens |
|---|---|
| U13 | The reconciler finds documents that are unfinished after 1 hour and marks them as `FAILED`. |
| U13.1 | It publishes `DocumentFailed`, so the user gets an email. |

### Chunks and embeddings (U9)

A **chunk** is a small part of the text. An **embedding** is a list of 1,536 numbers that describes its meaning. Texts with a similar meaning get similar numbers.

1. Extract the text page by page. No text means a scanned file, so the status becomes `FAILED`.
2. Split it into chunks of about 2,000 characters, with a 200 character overlap.
3. Keep the page number with each chunk, to show it as the source.
4. Get the embeddings in batches of 50.
5. Save everything in one transaction, so a repeated message leaves no duplicates.

## Question flow

| Step | What happens |
|---|---|
| Q1 | The user asks a question. |
| Q1.1 | The API checks the rate limit and looks for a saved answer in Redis. If there is one, it skips to Q6. |
| Q2 | The question becomes an embedding, with the same model used for the chunks. |
| Q3 | Hybrid search in PostgreSQL: closest meaning (pgvector) plus matching words (full-text). The 5 best passages are kept. |
| Q4 | The question and the passages go to the AI model. It answers only from them, or says that the answer was not found. |
| Q5 | The API saves the answer in Redis. "Not found" is never saved. |
| Q6 | The user gets the answer with its sources: file, page and section. |

## Authentication flow

The users are employees, so they sign in with the work account they already have. The app stores no passwords, and someone who leaves the company cannot sign in again once their account is disabled. An app for customers would use Entra External ID instead.

| Step | What happens |
|---|---|
| A1 | The API redirects the browser to Entra ID, where the user signs in with their work account. |
| A2 | The API exchanges the returned code for a token and validates it. |
| A3 | The API saves the session in Redis and returns a secure cookie. The browser never sees the token. |
| A4 | Every request sends the cookie. Without a valid session, the answer is `401`. |

Roles: a *Reader* asks questions, and an *Uploader* can also upload.

## Sequence diagrams

The architecture diagram shows which services exist. These diagrams show the order in which they talk to each other. Read them from top to bottom.

| In the diagram | Meaning |
|---|---|
| Solid arrow | A request, a message or an event |
| Dashed arrow | The response |
| `alt` | Only one of the parts happens |
| `opt` | Happens only if the condition is true |
| `loop` | Repeats |
| `break` | Stops the flow here |

The editable `.drawio` files are in [docs/architecture/sequence-flow](docs/architecture/sequence-flow).

### Upload and status polling

![Sequence diagram: document upload and status polling](docs/architecture/sequence-flow/sd-upload-polling-v1.0.0.png)

1. The browser sends the PDF to `POST /api/v1/documents`, and the API checks it. An empty file gets `400`, and a file that is not a PDF gets `415`.
2. For a valid file, the API saves a record as `PENDING`, stores the PDF and returns `202 Accepted`. The `Location` header holds the address for checking the status.
3. Storing the file raises `BlobCreated`. The event reaches the worker through the messaging middleware, which is Event Grid and the Service Bus queue. The API never calls the worker directly.
4. The worker sets the status to `PROCESSING`, downloads the PDF and splits it into chunks.
5. If there is text, the worker gets the embeddings, saves the chunks together with the status `READY`, and publishes `DocumentReady`. If the PDF is damaged or has no text, it saves `FAILED` and publishes `DocumentFailed`.
6. The worker completes the message last. If it crashes before that, the message is delivered again.
7. Meanwhile, the browser calls `GET /api/v1/documents/{id}` every 2 seconds. It stops at `READY` or `FAILED`, or after 5 minutes.

The worker and the browser run at the same time, so the polling can start before or after the worker does.

### Email notification

![Sequence diagram: email notification when a document is finished](docs/architecture/sequence-flow/sd-notification-v1.0.0.drawio.png)

1. The worker publishes `DocumentReady` or `DocumentFailed`. The reconciler can also publish `DocumentFailed`.
2. Event Grid sends the event to the notification function.
3. The function loads the matching template from Blob Storage, `document-ready.html` or `document-failed.html`, and fills it in.
4. It sends the email through the email service and returns `200` to Event Grid.

If the function fails, Event Grid sends the same event again later. The status of the document does not change.

### Reconciliation of stuck documents

![Sequence diagram: reconciliation of stuck documents](docs/architecture/sequence-flow/sd-reconciliation-v1.0.0.drawio.png)

1. A timer starts the reconciler every 10 minutes.
2. One SQL statement marks the stuck documents as `FAILED` and returns them. Stuck means not finished 1 hour after the upload.
3. The reconciler publishes one `DocumentFailed` event for each document, and the email notification flow above takes over. If nothing was stuck, it publishes nothing.

Without this step, a document whose message was lost would stay unfinished forever, and the user would never know.

### Question and answer (planned)

![Sequence diagram: question and answer with cache](docs/architecture/sequence-flow/search-flow-v1.0.0.drawio.png)

This is the target design. Today, `GET /api/v1/search/passages?q=...` does the validation, the embedding and the hybrid search, and returns the passages. `POST /api/v1/search/answers` also sends them to the AI model for an answer. The cache is not built yet.

1. The browser sends the question. If it is empty or longer than 500 characters, the API returns `400` and stops.
2. The embeddings model turns the question into a vector.
3. The API looks in Redis for a similar question that was already answered. If there is one, it returns the saved answer and skips the search and the AI model.
4. Otherwise, hybrid search in PostgreSQL finds the best chunks, and the AI model writes an answer from them.
5. The API saves the answer in Redis with an expiry time, and returns it with its sources.

If embeddings are not configured, the search uses keywords only, and nothing is saved in the cache.

In this diagram the cache lookup comes after the embedding, because it searches by meaning. In the question flow above it comes before (Q1.1), because it looks for the same words. The choice between the two is still open.

## When something fails

| Problem | What happens |
|---|---|
| The worker crashes | The lock expires and the message returns to the queue. |
| A temporary error, such as a rate limit | The message is tried again. |
| It still fails after the maximum number of tries | The status becomes `FAILED` and the message goes to the dead-letter queue. |
| The same message arrives twice | Service Bus drops duplicates for 24 hours, and the worker skips documents that are `READY`. |
| The email fails | The document stays `READY`, and Event Grid delivers the event again. |

## Azure services

| Service | Used for |
|---|---|
| PostgreSQL | The main data: documents, chunks and embeddings |
| Blob Storage | The original PDFs and the email templates |
| Service Bus | The queue between the upload and the worker |
| Event Grid | Announces new files and finished documents |
| Azure OpenAI | Embeddings, and later the answers |
| Communication Services | Sends the emails |
| Redis | Sessions, saved answers and rate limits |
| Key Vault, App Configuration | Secrets and settings |
| Azure Monitor | Logs, metrics and alerts |

The services sign in to each other with managed identities instead of passwords. The diagram lists the role each one needs.

## What is built so far

The diagram shows the complete plan. The code does not cover all of it yet.

- [x] Upload, status and hybrid search
- [x] Worker: chunks, embeddings and events
- [x] Reconciler
- [x] Email notifications
- [ ] Answers from the AI model (Q4): for now, search returns the passages, not an answer
- [ ] Redis: saved answers and rate limit (Q1.1, Q5)
- [ ] Sign-in with Entra ID (A1 to A4)
- [ ] Slack, Discord and Teams (U11.1)
- [ ] Section titles for each chunk
- [ ] App Configuration and OpenTelemetry

## Profiles

The API and the worker have two Spring profiles. Settings that are the same everywhere, such as the 50 MB upload limit, are in `application.yml`.

| Profile | Used for | Settings |
|---|---|---|
| `dev` (default) | Your machine | Database defaults match `docker-compose.yml`, and the SQL is shown in the log |
| `prod` | Azure | No defaults for the database and the Azure services |

In Azure, set `SPRING_PROFILES_ACTIVE=prod` on both container apps.