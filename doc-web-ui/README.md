# doc-web-ui

DocQuest, the web page of the RAG system. Someone who is new on a project asks a question on the home page and gets an answer from the project guides, with the page it comes from.

```
npm install
npm run dev
```

Opens on http://localhost:5173 and sends `/api` to `doc-api-search` on http://localhost:8080.

## Demo data

`VITE_DEMO_DATA=true` in `.env.development.local` makes `npm run dev` show made-up documents, projects, example answers and five sample PDFs, without the API. Set it to `false` for the real API. The data is in `src/common/api/demo/`, with the example answers in `facts.ts`, and a production build never contains it.

## Home page

Signed out, `src/features/home/components/welcome/` explains the app. Signed in, `AskHome.tsx` has the question box and the projects. The texts say what the app does now, also that OpenAI gets the documents and questions, so check `Limits.tsx` when the login or the AI provider changes. The drawing is `Sketch.tsx`, and its animations are in `src/index.css`. The page "How it works", at the bottom of the sidebar, is `guide/GuidePage.tsx` with the problem first and then one drawing for each step, so change it when a feature changes. To use a company logo, replace the drawing in `src/common/components/layout/Logo.tsx` and `public/favicon.svg`. The name is in `src/common/utils/appName.ts`.

## Commands

| Command | What it does |
|---|---|
| `./check` | Types and lint |
| `npm run build` | Production build in `dist/` |
| `npx playwright test` | End-to-end tests, with a mocked API and with the demo data |

## Not finished

- **PDF:** the API has no way to give the page the PDF yet, so without demo data the panel shows the cited text. The address of the PDF goes in `src/features/conversations/api/preview.ts`.
- **Retry, re-embed and delete:** only with demo data. The API has no endpoint for them, so with the real API the actions are disabled and say why. The switch is `canChangeDocuments` in `src/common/api/documents.ts`.
- **Success chart:** counts only the latest 50 documents, because `GET /documents` returns no more.
- **Login:** the button opens the app as a demo user and protects nothing. RAG-21 replaces `src/features/auth/context/AuthContext.tsx`, and then the text in `src/features/settings/components/AccountSettings.tsx` must change too.
- **Projects:** only with demo data. The API has none, so with the real API the home page has only the question box, and the project pages do not exist. The switch is `hasProjects` in `src/common/api/projects.ts`. The upload form with the choice of a project, the Project column and filter, and `Change project` belong to it too. A document without a project is a general one: a question inside a project searches that project and the general documents.
- **Notifications:** only with demo data. The API has none, so with the real API there is no bell, and the settings page says that they are not available yet. The switch is `hasNotifications` in `src/common/api/notifications.ts`. Which ones the user wants and has read is kept in the browser.
- **Voice:** the microphone button listens for up to 60 seconds and puts the words in the question box. For now the browser turns the voice into text (`src/common/utils/recognition.ts`, in English). It stays on the device only when the browser has the language pack, which the app asks it to download. Otherwise the browser may send the recording to its maker, such as Google, and the page says so. Replace this before real users get the app: add `POST /api/v1/speech/transcriptions`, multipart with the part `file` (WebM, or MP4 from Safari), which returns `{"text": "..."}`, and set `hasSpeechApi` in `src/common/api/speech.ts` to `true`. Browsers allow the microphone only on HTTPS or localhost.
- **Questions about one document or project:** only with demo data. `POST /search/answers` always searches all documents, so with the real API the document page points to "Ask all documents". The switch is `canLimitQuestions` in `src/features/conversations/api/answer.ts`.
- **History:** the API stores no conversations and does not use earlier questions. They are kept in the browser tab until it closes or the user signs out.
