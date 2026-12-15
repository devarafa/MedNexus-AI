# MedNexus AI

> An AI-powered medical knowledge, research, and image-analysis platform for medical education — bilingual (English / Arabic), source-first, with clearly labeled AI.

> ⚠️ **Medical disclaimer:** MedNexus AI is intended for **informational and educational purposes only**. It is not a substitute for professional medical consultation, clinical diagnosis, or treatment decisions. AI-generated explanations and experimental model outputs may be incorrect and must not be used for medical decisions.

---

## About the Project

MedNexus AI is a bilingual web platform that helps users retrieve, understand, and explore medical information in one place. It combines medical terminology lookup, scientific literature exploration, general health information, clinical trials, medication labels, English and Arabic AI-assisted explanations, an illustrated body-systems atlas, study tools, and an **experimental** chest X-ray analysis module.

The project is developed as part of the **Digital Egypt Pioneers Initiative (DEPI)**.

### Project Information

| Item         | Value                                                                                                                                                                                              |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project type | AI-powered web application                                                                                                                                                                         |
| Domain       | Healthcare technology, artificial intelligence, and medical education                                                                                                                              |
| Project name | MedNexus AI                                                                                                                                                                                        |
| Team members | [Mohamed Arafa](https://github.com/devarafa), [Mennatallah Abdelkreem](https://github.com/menna-abdelkreem), [Renad Walid](https://github.com/renad76), [Hanen Hany](https://github.com/HanenHany) |

### Team

- Mohamed Arafa
- Mennatallah Abdelkreem
- Renad Walid
- Hanen Hany

Roles and responsibilities: [Task Assignment & Roles](Docs/Planning/Task-Assignment-and-Roles.md)

---

## Features

| Area                   | What it does                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Home**               | Hero search, term of the day, illustrated body systems, and a workspace overview of every tool                  |
| **Search**             | One query across 5 public sources, with an opt-in **Explain with AI** button on every result                    |
| **Study**              | Flashcards, AI quizzes, and a medical word builder                                                              |
| **Tools**              | 8 standalone tools (see below)                                                                                  |
| **Floating assistant** | A circular AI chat button on every page (bottom-right; bottom-left in Arabic/RTL), hidden on the full chat page |
| **Languages**          | Full English/Arabic with correct RTL, and no Arabic leakage in English mode                                     |

### Search sources

| Tab                          | Source             |
| ---------------------------- | ------------------ |
| `Medical Terms`              | NCBI MeSH          |
| `Medical Research`           | PubMed             |
| `General Health Information` | MedlinePlus        |
| `Clinical Trials`            | ClinicalTrials.gov |
| `Medication Labels`          | RxNorm + openFDA   |

### Tools (`/tools`)

| #    | Tool                       | Type                        |
| ---- | -------------------------- | --------------------------- |
| `01` | Chest X-ray Insight        | AI / imaging (experimental) |
| `02` | AI Chatbot                 | AI                          |
| `03` | Body Systems Atlas         | Anatomy                     |
| `04` | Medical Terms              | Source                      |
| `05` | Medical Research           | Source                      |
| `06` | General Health Information | Source                      |
| `07` | Clinical Trial Finder      | Source                      |
| `08` | Medication Label Lookup    | Source                      |

Tools `04–08` expose the same five sources as separate pages; `01–03` are unique to Tools. The chatbot and the floating assistant use the **same AI provider** as Search's "Explain with AI" — no separate key.

---

## Technologies

| Layer            | Technology                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| Frontend         | React 18, Vite, React Router, Lucide icons, custom CSS design system                                              |
| Backend          | Node.js, Express                                                                                                  |
| AI               | One shared provider for all AI features: Pollinations (free, keyless) by default, or OpenRouter / OpenAI / Gemini |
| External sources | NCBI MeSH, PubMed E-utilities, MedlinePlus, ClinicalTrials.gov, RxNorm/openFDA                                    |
| X-ray            | Public Hugging Face Space (configurable via `XRAY_SPACE_URL`)                                                     |
| Hosting          | Vercel — static frontend + `api/[...all].js` serverless Express function                                          |

---

## Run Locally

```bash
npm install
cp .env.example .env      # optional: the app works with no key on the free provider
npm run dev               # web: http://localhost:5173  |  API: http://localhost:8787
```

Other scripts:

```bash
npm run build     # production frontend in dist/
npm run preview   # preview the built frontend
npm run server    # API only (http://localhost:8787)
npm start         # API only, no watch
```

If port `5173` is busy: `npx vite --port 5174 --strictPort`.

> `.env` is gitignored and must never be committed. Add production secrets in **Vercel → Settings → Environment Variables**.

---

## Environment Variables

| Variable                          | Default                | Purpose                                                             |
| --------------------------------- | ---------------------- | ------------------------------------------------------------------- |
| `AI_PROVIDER`                     | `pollinations`         | `pollinations` (free, keyless) · `openrouter` · `openai` · `gemini` |
| `AI_API_KEY`                      | —                      | Key for the selected provider                                       |
| `AI_MODEL`                        | `openai-fast`          | Model override                                                      |
| `AI_BASE_URL`                     | —                      | Custom OpenAI-compatible endpoint                                   |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | — / `gemini-2.5-flash` | Used when `AI_PROVIDER=gemini`                                      |
| `NCBI_EMAIL` / `NCBI_API_KEY`     | —                      | Higher NCBI rate limits                                             |
| `CLIENT_ORIGIN`                   | any                    | Comma-separated allowed origins; leave empty on Vercel              |
| `SOURCE_SIGNING_SECRET`           | random per boot        | Stable HMAC secret for source tokens                                |
| `XRAY_SPACE_URL`                  | public HF Space        | Override the X-ray model endpoint                                   |
| `PORT`                            | `8787`                 | Local API port                                                      |

See [`.env.example`](./.env.example).

---

## API

| Method | Path                                                    | Notes                                                                 |
| ------ | ------------------------------------------------------- | --------------------------------------------------------------------- |
| GET    | `/api/ping`                                             | health check                                                          |
| GET    | `/api/ai/status`                                        | `{ configured, provider, mode }`                                      |
| GET    | `/api/terms?q=` · `/api/research?q=` · `/api/health?q=` | signed results                                                        |
| GET    | `/api/trials?q=` · `/api/drugs?q=`                      | search versions of the trial/label tools                              |
| POST   | `/api/explain`                                          | `{ type, language, topic, source: { name, id, text, token } }`        |
| POST   | `/api/ai`                                               | server-side source fetch + signed explanation                         |
| POST   | `/api/chat`                                             | `{ messages, language }` — used by the chatbot and floating assistant |
| POST   | `/api/trials` · `/api/trials/summary`                   | trial search / optional summary                                       |
| POST   | `/api/drugs`                                            | RxNorm + openFDA label search                                         |
| POST   | `/api/quiz` · `/api/breakdown`                          | study tools                                                           |
| POST   | `/api/xray` · GET `/api/xray/image?path=`               | image analysis and proxied image                                      |

---

## Repository Structure

```
.
├── README.md              this file
├── Docs/                  project documentation (planning, requirements, design, diagrams)
├── api/[...all].js        Vercel serverless entry → Express app
├── server/
│   ├── index.js           Express routes, rate limits, validation, errors
│   └── services/          mesh, pubmed, medlineplus, ncbi, trials, drugs, xray, ai
├── src/
│   ├── pages/             Home, Search, Explain, Tools, Study, Info, tool pages
│   ├── components/        Header, SearchBar, ResultCards, AiDock, SystemViewer, …
│   ├── services/api.js    all browser → /api calls
│   ├── i18n/              English/Arabic dictionaries + language context
│   └── styles/            design system, RTL, page styles
├── public/logo.png
├── vercel.json            build + SPA fallback config
└── .env.example           environment template (never commit .env)
```

---

## Documentation

All academic and design documentation lives in [`Docs/`](./Docs):

| Section                      | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Planning**                 | [Project Proposal](Docs/Planning/Project-proposal.md), [Project Plan](Docs/Planning/Project-plan.md), [Task Assignment & Roles](Docs/Planning/Task-Assignment-and-Roles.md), [Risk Assessment](Docs/Planning/Risk-assessment-and-Mitigation-plan.md), [Key Performance Indicators](Docs/Planning/KPIs.md), [Assumptions & Open Decisions](Docs/Planning/Assumptions-and-open-decisions.md)                                                                                                                                  |
| **Literature Review**        | [Literature Review](Docs/Literature%20Review/Literature%20Review.md), [Final Grading Criteria](Docs/Literature%20Review/Final-Grading-Criteria.md), [Feedback & Evaluation](Docs/Literature%20Review/Feedback-and-Evaluation.md)                                                                                                                                                                                                                                                                                            |
| **Requirements Gathering**   | [Stakeholder Analysis](Docs/Requirements-Gathering/stakeholder-analysis.md), [User Stories & Use Cases](Docs/Requirements-Gathering/user-stories-and-use-cases.md), [Functional Requirements](Docs/Requirements-Gathering/functional-requirements.md), [Non-Functional Requirements](Docs/Requirements-Gathering/non-functional-requirements.md), [Requirements Overview](Docs/Requirements-Gathering/Requirements.md), [Assumptions & Open Decisions](Docs/Requirements-Gathering/Assumptions%20and%20Open%20Decisions.md) |
| **API Documentation**        | [API References](Docs/API%20References.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **System Analysis & Design** | [Diagrams](Docs/System%20Analysis%20&%20Design/diagram), [UI/UX Design](Docs/System%20Analysis%20&%20Design/design/UI&UX.md)                                                                                                                                                                                                                                                                                                                                                                                                |

---

## Key Dates

| Date             | Event                                                                                         | Status    |
| ---------------- | --------------------------------------------------------------------------------------------- | --------- |
| 6 November 2026  | Software architecture, database design, system diagrams, and UI/UX design                     | Confirmed |
| 30 November 2026 | Final delivery: source code on GitHub, README and documentation, and the deployed application | Confirmed |
| 4 December 2026  | Presentation                                                                                  | Confirmed |

The period-by-period schedule is a provisional proposal. See the [Project Plan](Docs/Planning/Project-plan.md).

---

## Deployment

The backend cannot run on GitHub Pages, so the project is deployed on **Vercel** (static frontend + serverless API).

Ready-made deployment files: https://med-nexus-ai-one.vercel.app/

- `api/[...all].js` — Vercel function that mounts the Express app.
- `vercel.json` — Vite build output, SPA fallback that excludes `/api/*`, 60s function duration.
- `server/index.js` — exports `app` and only opens a port when not on Vercel.

---

## Security Notes

- Provider keys live only on the server; the browser calls `/api` only.
- Every search result carries an HMAC signature that `/api/explain` verifies (tampering → `422`).
- In-memory per-IP rate limits on search, explain, and AI routes.
- `nosniff`, `no-referrer`, and `X-Frame-Options: DENY` headers; no stack traces returned.
- Request bodies are capped at 12 MB locally; Vercel Hobby caps around 4.5 MB, so large X-ray uploads may need a smaller image.
