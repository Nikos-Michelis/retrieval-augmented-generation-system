# Implementation plan

Everything left to do, from the code as it is today to the final deployment on Azure. Based on a review of the code on 24 December 2026.

**How to use it:** work through the tasks in order. Start a task only when the tasks it waits for are done. A task is done when every box in its ticket is ticked, not when the code is written. Commit after each one.

## 1. Where the project stands

The structure is good: four small apps with clear jobs, one database schema, and events between them. The API and the worker now build a `.jar`, but nothing has run end to end.

| App | Written | Problems to fix | Missing |
|---|---|---|---|
| `doc-api-search` | Upload, status, hybrid search, `dev` and `prod` profiles | None found by reading the code | Tests, answers from the AI model, login, delete |
| `doc-worker-ingestion` | Service Bus consumer, chunks, embeddings, events | Tests in the build, transaction, false "failed" events | Real tests, a way to connect to LocalStack |
| `doc-func-reconciler` | Timer, SQL, event | No transaction, ignores `PROCESSING` | Tests |
| `doc-func-notifications` | Event Grid trigger, templates, email | None found by reading the code | Tests, a way to run without sending email |
| Web page (React) | Nothing | | All of it |
| LocalStack and Azure | Nothing | | All of it |

### Problems found in the code

| # | Problem | What it causes | Task |
|---|---|---|---|
| 1 | The worker's Docker image expects `app.jar`, but its `pom.xml` set no `finalName` | The image did not build | Fixed |
| 2 | The worker's only test starts the whole app and needs real settings | `mvn package` fails wherever they are missing, such as in Docker | RAG-01 |
| 3 | In `docker-compose.yml`, the worker is built from `doc-api-search`, waits for a health check that the API does not have, and lacks required settings | The worker never starts | Fixed |
| 4 | `target/` and `local.settings.json` were in Git | Build files in every commit, and later perhaps a secret | Fixed |
| 5 | One transaction covers all of `process()` | Nobody sees `PROCESSING`, the row stays locked during the OpenAI calls, and the event is sent before the commit | Fixed, to be tested in RAG-03 |
| 6 | `onFailed` publishes `DocumentFailed` even if the document is `READY` | A "failed" email for a document that works | Fixed, to be tested in RAG-03 |
| 7 | A missing blob is a normal `RuntimeException` | 10 useless retries | RAG-04 |
| 8 | The reconciler commits before it publishes | If publishing fails, the email is lost | RAG-08 |
| 9 | The reconciler looks only for `PENDING` | After problem 5 is fixed, a crash leaves documents in `PROCESSING` forever | RAG-08 |
| 10 | The notifier's `pom.xml` said Windows, `westus` and another resource group | It would be deployed in the wrong place | Fixed |

Smaller clean-up, in RAG-01: the worker has an `upload` that nobody calls and a `delete` that does nothing.

## 2. The order

**Deploy a small version early, then add the features.** Roles and managed identities cannot be tested fully on your machine. It is easier to find those problems with four simple apps than with login, Redis and an AI model on top.

| Milestone | Tasks | Result |
|---|---|---|
| **1. Works on your machine** | 01 to 10 | Upload a PDF, it becomes `READY` by itself, and search finds it |
| **2. First version on Azure** | 11 to 17 | The same, on Azure, open only to your IP address |
| **3. The remaining features** | 18 to 26 | Answers, web page, login, Redis |
| **4. Final deployment** | 27 | Open to the employees |

| # | Task | Waits for |
|---|---|---|
| [RAG-01](tickets/RAG-01-all-four-apps-build.md) | All four apps build | – |
| [RAG-02](tickets/RAG-02-an-upload-shows-pending.md) | An upload shows `PENDING` | 01 |
| [RAG-03](tickets/RAG-03-a-pdf-becomes-ready-without-messaging.md) | A PDF becomes `READY`, without messaging | 02 |
| [RAG-04](tickets/RAG-04-bad-pdfs-become-failed.md) | Bad PDFs become `FAILED` | 03 |
| [RAG-05](tickets/RAG-05-localstack-runs-with-everything-created.md) | LocalStack runs with everything created | – |
| [RAG-06](tickets/RAG-06-an-upload-becomes-ready-by-itself.md) | An upload becomes `READY` by itself | 03, 05 |
| [RAG-07](tickets/RAG-07-retries-and-the-dead-letter-queue-work.md) | Retries and the dead-letter queue work | 04, 06 |
| [RAG-08](tickets/RAG-08-the-reconciler-fails-stuck-documents.md) | The reconciler fails stuck documents | 02, 05 |
| [RAG-09](tickets/RAG-09-both-events-reach-the-notifier.md) | Both events reach the notifier | 06 |
| [RAG-10](tickets/RAG-10-real-embeddings.md) | Real embeddings | 06 |
| [RAG-11](tickets/RAG-11-azure-foundations.md) | Azure foundations | 01 |
| [RAG-12](tickets/RAG-12-the-api-is-online.md) | The API is online | 02, 11 |
| [RAG-13](tickets/RAG-13-an-upload-puts-a-message-in-the-queue.md) | An upload puts a message in the queue | 12 |
| [RAG-14](tickets/RAG-14-the-worker-scales-from-zero.md) | The worker scales from zero | 07, 10, 13 |
| [RAG-15](tickets/RAG-15-emails-arrive.md) | Emails arrive | 09, 14 |
| [RAG-16](tickets/RAG-16-the-reconciler-runs-on-azure.md) | The reconciler runs on Azure | 08, 15 |
| [RAG-17](tickets/RAG-17-alerts-and-the-first-full-test.md) | Alerts and the first full test | 16 |
| [RAG-18](tickets/RAG-18-search-quality-is-measured.md) | Search quality is measured | 10 |
| [RAG-19](tickets/RAG-19-answers-from-the-ai-model.md) | Answers from the AI model | 18 |
| [RAG-20](tickets/RAG-20-web-page.md) | Web page | 02 |
| [RAG-21](tickets/RAG-21-login-with-entra-id.md) | Login with Entra ID | 17, 20 |
| [RAG-22](tickets/RAG-22-redis-sessions-saved-answers-rate-limit.md) | Redis: sessions, saved answers, rate limit | 19, 21 |
| [RAG-23](tickets/RAG-23-delete-a-document.md) | Delete a document | 21 |
| [RAG-24](tickets/RAG-24-message-to-teams-or-slack-optional.md) | Message to Teams or Slack (optional) | 15 |
| [RAG-25](tickets/RAG-25-section-titles-optional.md) | Section titles (optional) | 18 |
| [RAG-26](tickets/RAG-26-one-place-for-logs-and-settings.md) | One place for logs and settings | 17 |
| [RAG-27](tickets/RAG-27-final-deployment.md) | Final deployment | 17 to 23, 26 |

RAG-01 and RAG-05 can start now, at the same time.

## 3. The tickets

Each task is a ticket in [`docs/tickets`](tickets/README.md), with a description and a checklist. The status is kept there, not here.

**Milestone 2** uses the plain Azure CLI, with every command kept in a script. There is no login yet, so the API must accept only your own IP address, and only test documents may be uploaded.

## Known limits

These are choices, not mistakes:

- **Scanned PDFs** are not supported. They would need OCR.
- **Everyone can read every document.** Rights per department are a separate project.
- **An email can arrive twice** after a crash at a bad moment. If sending keeps failing, the event ends in the dead-letter container.
- **No malware scan.** For real use, add Microsoft Defender for Storage, and start the worker from the scan result instead of from `BlobCreated`.
