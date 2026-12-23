# Implementation plan

Everything left to do, from the code as it is today to the final deployment on Azure. Based on a review of the code on 24 December 2026.

**How to use it:** work through the tasks in order. Start a task only when the tasks it waits for are done. A task is done when every box is ticked, not when the code is written. Commit after each one.

## 1. Where the project stands

The structure is good: four small apps with clear jobs, one database schema, and events between them. But no app has produced a `.jar` yet, and nothing has run end to end.

| App | Written | Problems to fix | Missing |
|---|---|---|---|
| `doc-api-search` | Upload, status, hybrid search, `dev` and `prod` profiles | None found by reading the code | Tests, answers from the AI model, login, delete |
| `doc-worker-ingestion` | Service Bus consumer, chunks, embeddings, events | Build, transaction, false "failed" events | Real tests, a way to connect to LocalStack |
| `doc-func-reconciler` | Timer, SQL, event | No transaction, ignores `PROCESSING` | Tests |
| `doc-func-notifications` | Event Grid trigger, templates, email | Deployment settings from the generator | Tests, a way to run without sending email |
| Web page (React) | Nothing | | All of it |
| LocalStack and Azure | Nothing | | All of it |

### Problems found in the code

| # | Problem | What it causes | Task |
|---|---|---|---|
| 1 | The worker's Docker image expects `app.jar`, but its `pom.xml` sets no `finalName` | The image does not build | 01 |
| 2 | The worker's only test starts the whole app and needs real settings | `mvn package` fails wherever they are missing, such as in Docker | 01 |
| 3 | In `docker-compose.yml`, the worker is built from `doc-api-search`, waits for a health check that the API does not have, and lacks required settings | The worker never starts | 01 |
| 4 | `target/` and `local.settings.json` are in Git | Build files in every commit, and later perhaps a secret | 01 |
| 5 | One transaction covers all of `process()` | Nobody sees `PROCESSING`, the row stays locked during the OpenAI calls, and the event is sent before the commit | 03 |
| 6 | `onFailed` publishes `DocumentFailed` even if the document is `READY` | A "failed" email for a document that works | 03 |
| 7 | A missing blob is a normal `RuntimeException` | 10 useless retries | 04 |
| 8 | The reconciler commits before it publishes | If publishing fails, the email is lost | 08 |
| 9 | The reconciler looks only for `PENDING` | After problem 5 is fixed, a crash leaves documents in `PROCESSING` forever | 08 |
| 10 | The notifier's `pom.xml` still says Windows, `westus` and another resource group | It would be deployed in the wrong place | 15 |

Smaller clean-ups, all in task 01: the worker has an `upload` that nobody calls and a `delete` that does nothing. The Container Apps Maven plugin is there with placeholder values and a public address, which a worker must not have.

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
| 01 | All four apps build | – |
| 02 | An upload shows `PENDING` | 01 |
| 03 | A PDF becomes `READY`, without messaging | 02 |
| 04 | Bad PDFs become `FAILED` | 03 |
| 05 | LocalStack runs with everything created | – |
| 06 | An upload becomes `READY` by itself | 03, 05 |
| 07 | Retries and the dead-letter queue work | 04, 06 |
| 08 | The reconciler fails stuck documents | 02, 05 |
| 09 | Both events reach the notifier | 06 |
| 10 | Real embeddings | 06 |
| 11 | Azure foundations | 01 |
| 12 | The API is online | 02, 11 |
| 13 | An upload puts a message in the queue | 12 |
| 14 | The worker scales from zero | 07, 10, 13 |
| 15 | Emails arrive | 09, 14 |
| 16 | The reconciler runs on Azure | 08, 15 |
| 17 | Alerts and the first full test | 16 |
| 18 | Search quality is measured | 10 |
| 19 | Answers from the AI model | 18 |
| 20 | Web page | 02 |
| 21 | Login with Entra ID | 17, 20 |
| 22 | Redis: sessions, saved answers, rate limit | 19, 21 |
| 23 | Delete a document | 21 |
| 24 | Message to Teams or Slack (optional) | 15 |
| 25 | Section titles (optional) | 18 |
| 26 | One place for logs and settings | 17 |
| 27 | Final deployment | 17 to 23, 26 |

Tasks 01 and 05 can start today, at the same time.

---

## Milestone 1: works on your machine

### 01. All four apps build

**What to build:** `mvn package` passes in every app, on a fresh copy of the repository, without any `.env` file.

**Waits for:** nothing

- [ ] The worker has the same `finalName` as the API.
- [ ] The worker's start-up test is gone, or gets its settings from the test itself. Task 03 adds a useful one.
- [ ] The compose file builds the worker from its own folder. The API has a health check, or the worker stops waiting for one.
- [ ] The worker is left out of the default `docker compose up` until task 06, because it has no queue to listen to.
- [ ] `target/`, `.idea/`, `.env` and `local.settings.json` are in the root `.gitignore` and removed from Git with `git rm --cached`.
- [ ] Each function has a `local.settings.example.json` without real values.
- [ ] The unused `upload`, `delete` and `FileInfo` are removed from the worker, and so is the Container Apps Maven plugin.
- [ ] Both Docker images build.

### 02. An upload shows `PENDING`

**What to build:** with only PostgreSQL and Azurite running, you upload a PDF and see it in the list.

**Waits for:** 01

- [ ] Flyway creates both tables on an empty database.
- [ ] Uploading a PDF returns `202` with an id, and the document is `PENDING`.
- [ ] `{id}.pdf` is in the `documents` container.
- [ ] A file that is not a PDF returns `415`, and a file over 50 MB returns `413`.
- [ ] If Blob Storage is down, the document is `FAILED` and the user gets an error.
- [ ] An automatic test covers the upload, with PostgreSQL and Azurite in Testcontainers.

### 03. A PDF becomes `READY`, without messaging

**What to build:** a test calls the processor with a document id. The document becomes `READY`, and the API finds a word from the PDF.

This is the most important local task. It tests the PDF, the chunks, the database and the statuses without Service Bus or Event Grid. If it is skipped, a wrong subscription and a bug in the chunker look the same: the document stays `PENDING`.

**Waits for:** 02

- [ ] The transaction covers only the end: lock the row, check it is not `READY`, delete old chunks, insert new ones, set `READY`. The download and the embeddings happen before it.
- [ ] `PROCESSING` is visible while the work runs.
- [ ] The event is published after the commit.
- [ ] A document that is already `READY` publishes the event again and does nothing else. This covers a crash between the commit and the event.
- [ ] `DocumentFailed` is published only if the status really changed to `FAILED`.
- [ ] Without an OpenAI endpoint, the `dev` profile uses fake embeddings: 1,536 numbers calculated from the text, never all zero. The `prod` profile refuses to start without the endpoint.
- [ ] The worker can read from Azurite with a connection string, like the API.
- [ ] The test runs with Testcontainers and a mock event publisher.

### 04. Bad PDFs become `FAILED`

**What to build:** a file that can never be processed fails at once, with a clear reason in the log.

**Waits for:** 03

- [ ] A scanned PDF, a broken PDF and a password-protected PDF each become `FAILED` on the first try.
- [ ] A missing blob does too, instead of being retried.
- [ ] The log says why. Today this case is not logged.
- [ ] Processing the same document twice leaves the same number of chunks.
- [ ] Two workers on the same document at the same time leave one set of chunks.
- [ ] A 50 MB PDF works within the memory the container will have (2 GiB).

### 05. LocalStack runs with everything created

**What to build:** one command starts LocalStack, and one script creates every resource with the Azure CLI. The script is also practice for milestone 2.

**Waits for:** nothing. You need a LocalStack account with the Azure preview, but no Azure account.

- [ ] LocalStack for Azure is in the compose file. The token comes from `.env`, never from the compose file.
- [ ] The script creates the resource group, storage account, `documents` container, Service Bus namespace, the queue `sbq-documents`, the system topic with its subscription, and the custom topic.
- [ ] The queue has a lock of 5 minutes, 10 deliveries, and duplicate detection of 24 hours.
- [ ] The subscription takes only `BlobCreated` for `.pdf` files in `documents`.
- [ ] Uploading a file with the CLI puts one message in the queue.
- [ ] The script can run twice without errors.
- [ ] The script stops if the CLI is pointed at real Azure.

**What LocalStack does not do:**

| Limit | What to do |
|---|---|
| Azure OpenAI and Communication Services are not listed | Fake embeddings, and log the email |
| Event Grid drops events for Azure Functions | Use a webhook to the function's local address (task 09) |
| Event Grid delivers once, without retries or dead-letter | Test those on Azure |
| Role checks are off by default, and any role passes for Event Grid delivery | Test the roles on Azure |
| Renewing a message lock may not work: their documentation was not clear | Test with small PDFs |
| The image has no version tags | Write down the date when it last worked |

### 06. An upload becomes `READY` by itself

**What to build:** you upload a PDF through the API and do nothing else. A few seconds later it is `READY`.

**Waits for:** 03, 05

- [ ] The API and the worker use the same LocalStack storage account. Azurite is no longer needed for this run.
- [ ] The worker can connect to Service Bus with a connection string in `dev`, and only there.
- [ ] The worker uses one `TokenCredential` for everything. Today Service Bus creates its own.
- [ ] The upload goes PENDING → PROCESSING → READY without any manual step.
- [ ] Ten PDFs uploaded together all become `READY`.
- [ ] The README explains how to start everything, in order.

### 07. Retries and the dead-letter queue work

**What to build:** a temporary problem fixes itself, and a permanent one ends where you can see it.

**Waits for:** 04, 06

- [ ] Stop the database for a minute during processing. The document still becomes `READY`.
- [ ] An error that never goes away ends as `FAILED`, with the message in the dead-letter queue and a reason.
- [ ] A message without a valid document id goes straight to the dead-letter queue.
- [ ] Stop the worker in the middle of a document. It is processed after a restart.
- [ ] The maximum number of deliveries is a setting that matches the queue, not a constant in the code.
- [ ] What `getDeliveryCount()` returns on the first delivery is checked, so the last try is really the last one.

### 08. The reconciler fails stuck documents

**What to build:** a document that is unfinished for over an hour becomes `FAILED`, and an event is published.

**Waits for:** 02, 05

- [ ] It looks for `PENDING` and `PROCESSING`.
- [ ] The update and the event are in one transaction: update, publish, then commit. If publishing fails, nothing changes and the next run tries again.
- [ ] The time limit of 1 hour is a setting.
- [ ] A document that is 59 minutes old, or `READY`, is not touched.
- [ ] The function runs locally with the Azure Functions Core Tools.
- [ ] `DocumentFailed` arrives. Check it with a second subscription that sends to a Storage queue.

### 09. Both events reach the notifier

**What to build:** when a document is `READY` or `FAILED`, the notifier prepares the right email. Locally it writes it to the log.

**Waits for:** 06

- [ ] A local setting makes the function log the email instead of sending it.
- [ ] The templates can be read from local storage.
- [ ] A webhook subscription on the custom topic calls the local function. From a container, your machine is `host.docker.internal`.
- [ ] A finished document logs the "ready" email, and a scanned PDF the "failed" one.
- [ ] A file name with HTML in it is shown as text.
- [ ] A missing template makes the function fail, so that Event Grid tries again on Azure.

### 10. Real embeddings

**What to build:** a question in other words finds the right page. "How many days can I work from home?" finds "remote work is limited to two days per week".

This is the first task that needs an Azure account. The embeddings for a few test PDFs cost cents.

**Waits for:** 06

- [ ] An Azure OpenAI resource with a custom domain and a deployment of `text-embedding-3-small`.
- [ ] Your own user has `Cognitive Services OpenAI User`.
- [ ] `embed("hello")` returns 1,536 numbers.
- [ ] The API and the worker use the same deployment.
- [ ] Documents with fake embeddings are deleted and processed again. The two kinds cannot be mixed.
- [ ] The apps run from IntelliJ for this, not in Docker, because a container cannot see your `az login`.
- [ ] A rate limit (`429`) leads to a retry, not to `FAILED`.

---

## Milestone 2: first version on Azure

Use the plain Azure CLI and keep every command in a script, next to the LocalStack one. There is still no login, so **the API must accept only your own IP address**, and only test documents may be uploaded.

### 11. Azure foundations

**What to build:** the shared resources that every app needs.

**Waits for:** 01

- [ ] A budget with an email alert, before anything else.
- [ ] Resource group `rg-docsearch-dev`, in one region for everything.
- [ ] Log Analytics and Application Insights.
- [ ] Container Registry, Basic, admin user off.
- [ ] PostgreSQL Flexible Server: smallest size, `VECTOR` allowed in `azure.extensions`, a long random password.
- [ ] Storage account for the PDFs: no public access, soft delete on for 7 days, containers `documents` and `email-templates`.
- [ ] Key Vault with the database password.
- [ ] The Container Apps environment.

### 12. The API is online

**Waits for:** 02, 11

- [ ] The identity exists with its roles **before** the app does: `AcrPull`, `Key Vault Secrets User`, `Storage Blob Data Contributor`, `Cognitive Services OpenAI User`.
- [ ] The image is built for `linux/amd64` and tagged with a version, not `latest`.
- [ ] `SPRING_PROFILES_ACTIVE=prod` and `AZURE_CLIENT_ID` are set. Without the second one, every upload fails.
- [ ] The health probes point to the actuator endpoints.
- [ ] An upload returns `202` and the file is in Blob Storage.
- [ ] From another network, the answer is `403`.

### 13. An upload puts a message in the queue

**Waits for:** 12

- [ ] Service Bus, **Standard**. Basic has no duplicate detection.
- [ ] The queue has the same settings as in task 05.
- [ ] The system topic has an identity with `Azure Service Bus Data Sender`, given **before** the subscription is created.
- [ ] An upload puts one message in the queue. Look at it with *Peek*.

### 14. The worker scales from zero

**Waits for:** 07, 10, 13

- [ ] The identity has `AcrPull`, `Key Vault Secrets User`, `Storage Blob Data Reader`, `Azure Service Bus Data Receiver` and `Cognitive Services OpenAI User`.
- [ ] No ingress. Minimum 0, maximum 3 copies.
- [ ] The scale rule watches the queue and has its own identity.
- [ ] An upload starts a copy, the document becomes `READY`, and the worker goes back to 0.
- [ ] 20 uploads start more than one copy, and no document is processed twice.
- [ ] A copy that is stopped in the middle of a PDF does not lose it.

### 15. Emails arrive

**Waits for:** 09, 14

- [ ] The notifier's `pom.xml` has the right resource group, region, Linux and Flex Consumption.
- [ ] The custom topic exists, and the worker's identity has `EventGrid Data Sender` on it.
- [ ] Communication Services with an Azure-managed domain, and a role for the function's identity to send.
- [ ] The function's identity can read the templates, and the templates are uploaded.
- [ ] The function has its own storage account.
- [ ] The subscription is created after the function is deployed, and has dead-lettering on.
- [ ] A normal PDF and a scanned one each lead to the right email. All emails go to one address until task 21.

### 16. The reconciler runs on Azure

**Waits for:** 08, 15

- [ ] Its own function app and storage account.
- [ ] The identity has `EventGrid Data Sender` and `Key Vault Secrets User`.
- [ ] A test document from two hours ago becomes `FAILED` within 10 minutes, and the email arrives.

### 17. Alerts and the first full test

**Waits for:** 16

- [ ] Alert: a message in the dead-letter queue.
- [ ] Alert: messages waiting for over 30 minutes, which means that the worker is not running.
- [ ] Every check from tasks 04, 06 and 07 passes on Azure too.
- [ ] After a day without use, the worker and the functions are at zero.
- [ ] The real cost of a few days is written in the README.
- [ ] A new resource group can be built from the script alone.

---

## Milestone 3: the remaining features

### 18. Search quality is measured

**What to build:** a list of about 20 questions with the right page for each, plus 5 questions that no document answers. A test prints how often search finds the right page.

Do this before the AI model. If search returns the wrong page, no model can give the right answer.

**Waits for:** 10

- [ ] The questions use other words than the documents.
- [ ] The result is a number, such as "17 of 20 in the first 5".
- [ ] A minimum similarity is chosen from the results, not guessed. It applies only to the search by meaning.
- [ ] The number is in the README.

### 19. Answers from the AI model

**What to build:** the user asks a question and gets an answer with its sources, or "not found".

**Waits for:** 18

- [ ] A new endpoint for answers. The current search stays as it is.
- [ ] The model answers only from the passages, and returns the numbers of the ones it used.
- [ ] The code checks those numbers. An answer without a valid source becomes "not found".
- [ ] If search finds nothing close enough, the model is not called.
- [ ] All 5 questions without an answer return "not found".
- [ ] If the model is down or slow, the user gets a clear message and still sees the passages.
- [ ] Instructions hidden inside a PDF do not change the behaviour. Test it with one.

### 20. Web page

**What to build:** a small React app with three parts: upload, list with statuses, and questions.

**Waits for:** 02. It can start with search results, and show answers after task 19.

- [ ] The status refreshes by itself until it is `READY` or `FAILED`.
- [ ] Clear messages for a wrong file type and a file that is too big.
- [ ] Each result shows the file and the page.
- [ ] The upload page says that every employee can read what is uploaded.
- [ ] React is served from the same address as the API. The login cookie in task 21 needs it.

### 21. Login with Entra ID

**What to build:** only employees can open the app, and only some of them can upload.

**Waits for:** 17, 20

- [ ] One app registration, for your own organization only, with the roles `Reader` and `Uploader`.
- [ ] The API does the login. The browser gets only a cookie: `HttpOnly`, `Secure`, `SameSite=Lax`.
- [ ] CSRF protection stays on, and React sends the token.
- [ ] Without a session the answer is `401`. A `Reader` who uploads gets `403`.
- [ ] `owner_id` stores the user's object id.
- [ ] The email goes to the person who uploaded the file. Their address must be stored too, because the event has no address today.
- [ ] The IP restriction stays until task 27.

### 22. Redis: sessions, saved answers, rate limit

**What to build:** users stay signed in with more than one API copy, repeated questions are free, and one user cannot run up the bill.

**Waits for:** 19, 21

- [ ] Sessions are in Redis, so a restart signs nobody out.
- [ ] Answers are saved for 1 hour. Errors and "not found" are never saved.
- [ ] A new or deleted document makes the old answers invalid.
- [ ] Too many questions from one user return `429`.
- [ ] Decided and tested: what happens when Redis is down. Nobody can sign in then, because the sessions are there.

### 23. Delete a document

**What to build:** the owner deletes a document, and it disappears from search and from the saved answers.

**Waits for:** 21. The part about saved answers needs 22.

- [ ] Only the owner can delete it.
- [ ] The record and its chunks go first, then the file.
- [ ] A document that is being processed can be deleted too. The worker stops without an error.
- [ ] Files without a record are cleaned up once a day by a second timer in the reconciler.

### 24. Message to Teams or Slack (optional)

**Waits for:** 15

- [ ] The webhook address is in Key Vault.
- [ ] If the webhook fails, the retry does not send the email twice.

### 25. Section titles (optional)

**Waits for:** 18

- [ ] Each chunk stores the title of its section.
- [ ] The number from task 18 goes up. If it does not, remove the change.

### 26. One place for logs and settings

**Waits for:** 17

- [ ] All four apps send logs and traces to Application Insights.
- [ ] One document can be followed by its id, from the upload to the email.
- [ ] No log contains the text of a document or an email address.
- [ ] Decide if App Configuration is worth it. With four apps, environment variables may be enough. If so, remove it from the diagram.

---

## Milestone 4: final deployment

### 27. Final deployment

**What to build:** the complete app, open to the employees.

**Waits for:** 17 to 23, 26

**Safety**
- [ ] The IP restriction is removed only after the login has been tested from another network.
- [ ] No secret is in Git, also not in the history.
- [ ] Every identity has only the roles it needs, and each one has been checked.
- [ ] PostgreSQL uses a managed identity, or the password has been changed since the tests.
- [ ] Decided: does "allow Azure services" on the database firewall stay? It lets in connections from other Azure customers too.

**Reliability**
- [ ] PostgreSQL has backups, and one has been restored as a test.
- [ ] A new version can be deployed, and the old one brought back.
- [ ] A database migration has been tested on a copy with data.

**Release**
- [ ] The test documents and users are gone.
- [ ] The full test from task 17 passes again, now with login.
- [ ] The quality test from task 18 has the same result as on your machine.
- [ ] The README shows how to run it, what it costs, and the known limits.
- [ ] The diagram matches what was built.

## Known limits

These are choices, not mistakes:

- **Scanned PDFs** are not supported. They would need OCR.
- **Everyone can read every document.** Rights per department are a separate project.
- **An email can arrive twice** after a crash at a bad moment. If sending keeps failing, the event ends in the dead-letter container.
- **No malware scan.** For real use, add Microsoft Defender for Storage, and start the worker from the scan result instead of from `BlobCreated`.
