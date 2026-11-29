<div align="center">

<img src="public/favicon.svg" alt="PrepForge AI Logo" width="72" height="72" />

# PrepForge AI — Technical Interview Preparation Assistant

**AI-powered mock interviews, real-time answer evaluation, structured study guides, timed skill certifications, and ATS resume building — powered by Cloud AI APIs and Supabase.**

[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_Postgres_RLS-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Cloud AI](https://img.shields.io/badge/Cloud_AI-OpenAI--Compatible-10B981?style=for-the-badge&logo=openai&logoColor=white)](#ai-integration)

<p>
  <a href="https://technical-interview-assistant.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/Live_Demo-Visit_Deployed_App-10B981?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  &nbsp;
  <a href="https://github.com/24A31A05EQ/TECHNICAL_INTERVIEW_ASSISTANT" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository" />
  </a>
</p>

<p>
  <strong>Live Website:</strong>
  <a href="https://technical-interview-assistant.vercel.app" target="_blank">https://technical-interview-assistant.vercel.app</a>
</p>

</div>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [AI Integration](#ai-integration)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Database Schema and Security](#database-schema-and-security)
- [API Documentation](#api-documentation)
- [Screenshots and Demo](#screenshots-and-demo)
- [Testing and Verification](#testing-and-verification)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## About the Project

**PrepForge AI** is a full-stack technical interview preparation studio built to simulate realistic engineering interviews using a **unified server-side Cloud AI API** (supporting Groq, OpenRouter, Gemini, OpenAI, or Hugging Face Inference Providers) and **Supabase PostgreSQL**.

### Problem It Solves

Technical candidates often split their preparation across static question lists, ungraded self-practice, disconnected note apps, and cloud AI tools that leak prompts or lack structured feedback. PrepForge AI consolidates the workflow into a single workspace:

1. **Authenticate Safely:** Email/password signup and login with verified-email enforcement and Supabase Row-Level Security (RLS).
2. **Select Track & Difficulty:** Choose from **12 technical tracks** across **Beginner**, **Intermediate**, and **Advanced** difficulty levels.
3. **Practice One Question at a Time:** Generate fresh AI questions, submit written responses, receive structured scoring (`0–100`), strengths, weaknesses, tips, ideal answers, and request adaptive follow-up questions.
4. **Track & Certify Progress:** Review historical interview transcripts, bookmark high-yield guides, take timed assessments, and explicitly generate, print, or download PDF certificates upon passing (`>= 75%`).

### Intended Users

- **Computer Science & Engineering Students** preparing for campus placements and technical rounds.
- **Software Developers** sharpening fundamentals across DSA, System Design, Backend, Frontend, and Core CS subjects.
- **Self-Paced Learners** who want structured feedback, follow-up probes, and concept breakdowns in one workspace.

---

## Features

To keep documentation transparent, implemented backend-connected capabilities are separated from client-side / preview modules below.

### Implemented Core Features (Backend & Database Connected)

<details>
<summary><strong>1. AI-Powered Mock Interview Studio (<code>/practice</code>)</strong> — Cloud AI + Supabase persistence</summary>

- **12 Technical Tracks:** `Java`, `Python`, `C++`, `DSA`, `SQL`, `DBMS`, `Computer Networks`, `Operating Systems`, `React`, `JavaScript`, `Spring Boot`, and `System Design`.
- **3 Difficulty Tiers:** `Beginner`, `Intermediate`, and `Advanced`.
- **Structured Question Generation:** Generates 3 tailored technical questions per session via `POST /api/ai/generate-questions`.
- **Structured Answer Evaluation:** Evaluates candidate responses via `POST /api/ai/evaluate-answer`, returning a numeric score (`0–100`), overall feedback, `strengths[]`, `weaknesses[]`, `tips[]`, `idealAnswer`, and a contextual `followUpPrompt`.
- **Adaptive Follow-Up Mode:** Requests a deeper follow-up question tailored to the candidate's previous prompt and answer.
- **Session Persistence:** Completed interview sessions and per-question answers are stored in `public.interviews` and `public.interview_answers`.

</details>

<details>
<summary><strong>2. Authentication, Verified Email Gating & Profile Sync (<code>/auth</code>, <code>/profile</code>)</strong></summary>

- **Supabase Auth:** Sign up, sign in, sign out, session persistence, and password recovery flows.
- **Verified-Account Gate:** Protected routes (`ProtectedRoute.tsx`) and server-side `/api/ai/*` handlers verify JWT tokens and enforce `email_confirmed_at` / `confirmed_at`.
- **Automatic Profile Provisioning:** PostgreSQL trigger `handle_new_user()` creates a corresponding `public.profiles` record on signup.
- **Consistent Profile Updates:** Updating profile details on `/profile` persists directly to `public.profiles` (scoped by `auth.uid() = id`) and synchronizes auth user metadata immediately across the UI and generated certificates.

</details>

<details>
<summary><strong>3. Interview History & Concept Explainer (<code>/history</code>, <code>/guides</code>)</strong></summary>

- **Interview History (`/history`):** Fetches past interview records and nested answer evaluations from Supabase, displaying scores, timestamps, strengths, weaknesses, and ideal answers.
- **On-Demand AI Concept Explainer (`/guides`):** Authenticated users can request structured AI explanations (`POST /api/ai/explain-concept`) containing intuition, key concepts, a code example, common pitfalls, and interview takeaways.
- **Bookmarks (`/bookmarks`):** Save and remove guides, questions, or resources in `public.bookmarks` (deduplicated per user via `unique (user_id, resource_id)`).

</details>

<details>
<summary><strong>4. Timed Skill Certifications & PDF Export (<code>/certify</code>)</strong></summary>

- **Domain Assessments:** Timed domain quizzes stored in `public.assessment_results`.
- **Explicit Certificate Generation:** Passing assessments (`score_percent >= 75`) unlocks an explicit **Generate Certificate** action (certificates are never auto-issued on page load).
- **Database Persistence:** Issued certificates are stored in `public.certificates` with a unique `certificate_code` and `score_percent >= 75` constraint.
- **PDF Download & Print-Only Layout:** Built-in dependency-free **PDF 1.4 generator** (`src/lib/certificatePdf.ts`) creates a landscape A4 certificate PDF, alongside a print stylesheet that prints only the certificate card without app chrome.

</details>

<details>
<summary><strong>5. Contests & Registrations (<code>/compete</code>)</strong></summary>

- Lists public upcoming and archived technical contests from `public.contests` (plus local fallback display when empty).
- Authenticated users can create custom contests and register/unregister in `public.contest_registrations` protected by owner-scoped RLS.

</details>

### Client-Side & Preview Modules

<details>
<summary><strong>6. Modules Currently Running on Local State / Seeded Preview Data</strong></summary>

| Module | Route | Current Behavior |
| :--- | :--- | :--- |
| **Learning Guides & Prep Kits** | `/guides` | Curated static notes, code snippets, and multi-stage prep kits (`src/data/mockContent.ts`); kit progress is saved in `localStorage`. |
| **ATS Resume Builder** | `/resume` | Multi-section ATS resume editor with live preview and browser print/PDF export; resume drafts are persisted in `localStorage`. |
| **Dashboard Trend Charts** | `/dashboard` | Live interview/bookmark/assessment metrics come from Supabase; 7-day and 30-day score trend charts use sample preview series (`src/data/previewData.ts`). |
| **Leaderboard** | `/leaderboard` | Displays seeded global standings (`DEMO_LEADERBOARD`) merged with current user stats rather than a cross-user SQL aggregation query. |
| **Settings & Theme** | `/settings` | Light/Dark theme and study-goal / notification preferences are persisted in `localStorage`. |

</details>

### Planned Features (Not Yet Implemented)

- Multi-provider AI switching UI (allowing runtime model/provider selection directly in Settings).
- Live real-time coding compiler / sandboxed execution inside `/compete` and `/practice`.
- Server-backed global leaderboard rankings aggregated across verified user scores.
- Supabase persistence for `/resume` drafts across devices.

---

## Technology Stack

| Layer | Technology | Role in Application |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 + TypeScript 7 (`~7.0.2`) | Component UI architecture, hooks, strict static typing, and protected routing (`react-router-dom` v7). |
| **Build Tool & Dev Server** | Vite 8 (`^8.4.0`) + `@vitejs/plugin-react` | Fast HMR bundling and custom `localAiApiPlugin` middleware serving `/api/ai/*` during local development. |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react` | Utility-first styling, dark/light theming, print media rules, and vector UI icons. |
| **Server-Side API Handlers** | Node HTTP / Connect & Vercel Serverless Functions (`api/ai/*.ts`) | Validates requests, verifies Supabase JWTs, enforces per-user & per-IP rate limits, and proxies AI prompts server-side. |
| **Database & Authentication** | Supabase (`@supabase/supabase-js` v2) + PostgreSQL | Email/password authentication, session management, 8 relational tables, triggers, and Row-Level Security (RLS). |
| **AI Inference Engine** | Cloud AI API (OpenAI-Compatible) | Server-side `POST /chat/completions` integration supporting Groq, OpenRouter, Gemini, OpenAI, and Hugging Face Router with structured JSON output. |
| **PDF Generation** | Custom PDF 1.4 Byte-Stream Builder (`src/lib/certificatePdf.ts`) | Generates downloadable landscape A4 certificates client-side without external PDF library bloat. |
| **Linting & Type Checking** | `oxlint` (`^1.94.0`) + `tsc -b` | Fast static linting (`.oxlintrc.json`) and TypeScript project build verification. |

---

## Architecture

PrepForge AI strictly separates client-side Supabase reads/writes from server-side AI calls. The browser never holds AI API keys or contacts external AI providers directly; instead, requests pass through `/api/ai/*` where JWT authentication, email verification, and rate limiting are enforced before calling the configured Cloud AI provider.

```mermaid
flowchart TD
    User["Authenticated Browser User (React 19 SPA)"]

    subgraph Client["Frontend Layer (src/)"]
        UI["Pages: Practice, Guides, Certify, History, Profile"]
        SBClient["Supabase Browser Client (src/lib/supabase.ts)"]
        AIClient["AI HTTP Client (src/lib/aiClient.ts)"]
        PDF["PDF 1.4 Certificate Builder (certificatePdf.ts)"]
    end

    subgraph Server["API Middleware / Serverless Layer (vite.config.ts & api/)"]
        AuthLimit["JWT & Email Verification + Rate Limiter (authAndLimit.ts)"]
        GenQ["POST /api/ai/generate-questions"]
        EvalA["POST /api/ai/evaluate-answer"]
        Explain["POST /api/ai/explain-concept"]
        CloudBridge["Cloud AI Client (api/_lib/cloudAi.ts)"]
    end

    subgraph External["External Cloud Services"]
        SupabaseAuth["Supabase Auth (JWT & Verified Email)"]
        SupabaseDB["Supabase PostgreSQL (8 RLS-Protected Tables)"]
        CloudAI["Configured Cloud AI API (Groq / OpenRouter / Gemini / OpenAI / HF)"]
    end

    User --> UI
    UI --> SBClient
    UI --> AIClient
    UI --> PDF

    SBClient <-->|"Sign in / Session / RLS Queries"| SupabaseAuth
    SBClient <-->|"Interviews, Answers, Profiles, Certs, Bookmarks"| SupabaseDB

    AIClient -->|"Authorization: Bearer JWT"| GenQ
    AIClient -->|"Authorization: Bearer JWT"| EvalA
    AIClient -->|"Authorization: Bearer JWT"| Explain

    GenQ --> AuthLimit
    EvalA --> AuthLimit
    Explain --> AuthLimit
    AuthLimit -->|"auth.getUser(jwt)"| SupabaseAuth
    AuthLimit -->|"Allowed (<= 15 req/min)"| CloudBridge

    CloudBridge <-->|"POST /chat/completions (Bearer AI_API_KEY)"| CloudAI
```

---

## AI Integration

AI capabilities are implemented in [`api/_lib/cloudAi.ts`](api/_lib/cloudAi.ts) and invoked through three authenticated server-side endpoints under `api/ai/`.

### Server-Side Cloud AI Configuration

- **Required Secret:** `AI_API_KEY` (kept strictly server-side; never prefixed with `VITE_`). Also supports convenience provider variables (`GROQ_API_KEY`, `OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, or `HF_TOKEN`) when `AI_API_KEY` is unset.
- **Endpoint & Model Variables:** `AI_BASE_URL` and `AI_MODEL` (defaults automatically by provider/key prefix — for example `https://api.groq.com/openai/v1` with `llama-3.3-70b-versatile`, `https://generativelanguage.googleapis.com/v1beta/openai` with `gemini-2.5-flash`, `https://openrouter.ai/api/v1` with `meta-llama/llama-3.3-70b-instruct`, `https://api.openai.com/v1` with `gpt-4o-mini`, or `https://router.huggingface.co/v1` with `Qwen/Qwen2.5-72B-Instruct`).
- **Execution Options:**
  - Enforces structured JSON output via `response_format: { type: 'json_object' }` with automatic prompt-only retry if a backend rejects `response_format`
  - `45s` request timeout with secret redaction in logs and clean HTTP error mapping (`503` missing/invalid key or outage, `429` quota/rate limits, `502` unsupported model/network, `504` timeout)
- **Local Development & Vercel Serverless Parity:** [`vite.config.ts`](vite.config.ts) loads `.env` values server-side into `process.env` (without exposing non-`VITE_` variables to browser bundles) and mounts `/api/ai/*` directly inside Vite dev, while Vercel deploys `api/ai/*.ts` as serverless functions.

### AI Workflows

1. **Question Generation (`generateInterviewQuestionsWithCloudAi`):** Generates 3 distinct technical interview questions (`id`, `prompt`, `focusArea`, `expectedTopics[]`) or 1 targeted follow-up question based on the user's previous prompt and answer.
2. **Answer Evaluation (`evaluateAnswerWithCloudAi`):** Grades a candidate response (`score` 0–100) and generates structured `feedback`, `strengths[]`, `weaknesses[]`, `idealAnswer`, `tips[]`, and a contextual `followUpPrompt`.
3. **Concept Explanation (`explainConceptWithCloudAi`):** Produces structured study breakdowns (`title`, `summary`, `intuition`, `keyConcepts[]`, `exampleTitle`, `exampleCode`, `commonPitfalls[]`, `interviewTakeaways[]`).

---

## Project Structure

```text
AI Technical Interview Preparation Assistant/
├── api/
│   ├── _lib/
│   │   ├── authAndLimit.ts        # Supabase JWT verification, email check, sliding-window rate limiter
│   │   ├── http.ts                # Request body parser, method guards, JSON response helpers
│   │   └── cloudAi.ts             # Unified OpenAI-compatible Cloud AI client & JSON normalizers
│   └── ai/
│       ├── generate-questions.ts  # POST /api/ai/generate-questions
│       ├── evaluate-answer.ts     # POST /api/ai/evaluate-answer
│       └── explain-concept.ts     # POST /api/ai/explain-concept
├── public/
│   ├── favicon.svg                # Application SVG icon
│   └── icons.svg                  # Static SVG sprite/icons
├── src/
│   ├── components/
│   │   ├── auth/ProtectedRoute.tsx
│   │   ├── layout/{AppShell,PublicLayout}.tsx
│   │   └── ui/{Badge,BrandLogo,Button,PhasePreviewNotice,SectionHeader,StatCard,ThemeToggle,TiltCard}.tsx
│   ├── context/
│   │   ├── AuthContext.tsx        # Supabase session, profile fetch/update, auth actions
│   │   ├── DemoStateContext.tsx   # Client-side preferences, prep-kit & resume local persistence
│   │   └── ThemeContext.tsx       # Dark/light mode state
│   ├── data/
│   │   ├── mockAssessments.ts     # Certification tracks & timed quiz bank
│   │   ├── mockContent.ts         # Learning guides, prep kits, and reference content
│   │   ├── navigation.ts          # Sidebar navigation, 12 tracks, 3 difficulty levels
│   │   └── previewData.ts         # Dashboard preview series & seeded leaderboard data
│   ├── lib/
│   │   ├── aiClient.ts            # Authenticated fetch wrapper for /api/ai/*
│   │   ├── certificatePdf.ts      # Client-side PDF 1.4 generator for certificates
│   │   ├── supabase.ts            # Browser Supabase client initialization
│   │   └── supabaseData.ts        # Typed CRUD helpers for all 8 Supabase tables
│   ├── pages/                     # Route views (Landing, Auth, Dashboard, Practice, History, Guides, Certify, Compete, Leaderboard, Resume, Bookmarks, Profile, Settings, NotFound)
│   ├── App.tsx                    # React Router route definitions
│   ├── index.css                  # Tailwind CSS v4 styles & print-only rules
│   └── main.tsx                   # React root mount
├── supabase/
│   └── schema.sql                 # Full PostgreSQL schema, triggers, indexes, grants & RLS policies
├── .env.example                   # Environment variable template (placeholders only)
├── .oxlintrc.json                 # Oxlint configuration
├── index.html                     # HTML entry document
├── package.json                   # Scripts and dependencies
├── tsconfig.json                  # TypeScript solution config
├── vercel.json                    # SPA rewrite rules excluding /api/*
└── vite.config.ts                 # Vite configuration + localAiApiPlugin dev middleware
```

---

## Installation and Setup

### Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- A **Cloud AI API key** (Groq, OpenRouter, Google Gemini, OpenAI, or Hugging Face Inference Providers)
- A **Supabase** project ([supabase.com](https://supabase.com/)) with Email Auth enabled

### 1. Clone the Repository

```bash
git clone https://github.com/24A31A05EQ/TECHNICAL_INTERVIEW_ASSISTANT.git
cd TECHNICAL_INTERVIEW_ASSISTANT
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase and Cloud AI credentials:

```bash
cp .env.example .env
```

`.env.example` reference:

```env
# Client-safe Supabase configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Server-side Cloud AI configuration (never commit secrets or prefix with VITE_)
AI_API_KEY=your_cloud_ai_api_key
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=llama-3.3-70b-versatile
```

> **Security Note:** Never commit `.env` or place private Supabase service-role keys or AI API keys in `VITE_*` variables. `.gitignore` excludes `.env` files by default.

### 4. Set Up the Supabase Database

1. Open your **Supabase Dashboard → SQL Editor**.
2. Copy the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and execute it.
3. Confirm under **Authentication → Providers → Email** that email confirmation is enabled (required for verified-email gating on `/api/ai/*`).

### 5. Run the Application

```bash
# Start Vite dev server + integrated /api/ai/* middleware
npm run dev
```

When deploying to **Vercel**, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` in **Project Settings → Environment Variables**.

Additional commands defined in `package.json`:

```bash
# Type-check and build production bundle into dist/
npm run build

# Run Oxlint static analysis
npm run lint

# Preview the production dist/ bundle
npm run preview
```

---

## Database Schema and Security

All tables live in the `public` schema inside [`supabase/schema.sql`](supabase/schema.sql) with **Row-Level Security (RLS) enabled** on every table and explicit `authenticated` role grants.

### Table Overview

| Table | Purpose | RLS Policy Scope |
| :--- | :--- | :--- |
| `profiles` | Stores candidate name, email, headline, target role, location, GitHub handle, and bio; auto-populated via `handle_new_user()` trigger on `auth.users`. | `SELECT`, `INSERT`, `UPDATE` restricted to `auth.uid() = id`. |
| `interviews` | Stores completed mock interview metadata (`category`, `difficulty`, `overall_score`, `duration_label`, `question_count`). | `SELECT`, `INSERT`, `UPDATE`, `DELETE` restricted to `auth.uid() = user_id`. |
| `interview_answers` | Stores individual Q&A evaluations (`prompt`, `user_answer`, `score`, `feedback`, `strengths[]`, `weaknesses[]`, `ideal_answer`, `tips[]`). | `SELECT`, `INSERT`, `DELETE` require `auth.uid() = user_id` and parent `interviews.user_id = auth.uid()`. |
| `bookmarks` | Stores saved guides, questions, and resources deduplicated by `(user_id, resource_id)`. | `SELECT`, `INSERT`, `DELETE` restricted to `auth.uid() = user_id`. |
| `assessment_results` | Records timed certification attempts (`track_id`, `score_percent`, `correct_count`, `total_questions`, `passed`). | `SELECT`, `INSERT` restricted to `auth.uid() = user_id`. |
| `certificates` | Issues unique track certificates (`certificate_code`, `student_name`, `score_percent`) enforcing `score_percent >= 75`. | `SELECT`, `INSERT`, `UPDATE` restricted to `auth.uid() = user_id` with `score_percent >= 75`. |
| `contests` | Stores coding/system contests (`upcoming` or `archived`) with `sample_problems` (`jsonb`). | `SELECT` if `is_public = true` or `auth.uid() = created_by`; writes restricted to owner. |
| `contest_registrations` | Links users to registered contests uniquely by `(contest_id, user_id)`. | `SELECT`, `INSERT`, `DELETE` restricted to `auth.uid() = user_id`. |

### Entity-Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "triggers handle_new_user"
    AUTH_USERS ||--o{ INTERVIEWS : owns
    INTERVIEWS ||--o{ INTERVIEW_ANSWERS : contains
    AUTH_USERS ||--o{ INTERVIEW_ANSWERS : owns
    AUTH_USERS ||--o{ BOOKMARKS : saves
    AUTH_USERS ||--o{ ASSESSMENT_RESULTS : submits
    ASSESSMENT_RESULTS ||--o{ CERTIFICATES : "qualifies (>= 75%)"
    AUTH_USERS ||--o{ CERTIFICATES : earns
    AUTH_USERS ||--o{ CONTESTS : creates
    CONTESTS ||--o{ CONTEST_REGISTRATIONS : receives
    AUTH_USERS ||--o{ CONTEST_REGISTRATIONS : registers

    PROFILES {
        uuid id PK
        text full_name
        text email
        text headline
        text target_role
        text location
        text github
        timestamptz updated_at
    }

    INTERVIEWS {
        uuid id PK
        uuid user_id FK
        text category
        text difficulty
        integer overall_score
        text duration_label
        integer question_count
        timestamptz created_at
    }

    INTERVIEW_ANSWERS {
        uuid id PK
        uuid interview_id FK
        uuid user_id FK
        text question_key
        text prompt
        text user_answer
        integer score
        text feedback
    }

    BOOKMARKS {
        uuid id PK
        uuid user_id FK
        text resource_id
        text resource_type
        text title
        text category
    }

    ASSESSMENT_RESULTS {
        uuid id PK
        uuid user_id FK
        text track_id
        text track_name
        integer score_percent
        boolean passed
    }

    CERTIFICATES {
        uuid id PK
        text certificate_code
        uuid user_id FK
        uuid assessment_result_id FK
        text track_id
        text student_name
        integer score_percent
        timestamptz issued_at
    }

    CONTESTS {
        uuid id PK
        uuid created_by FK
        text title
        text category
        text difficulty
        text status
        boolean is_public
    }

    CONTEST_REGISTRATIONS {
        uuid id PK
        uuid contest_id FK
        uuid user_id FK
    }
```

---

## API Documentation

All AI endpoints require `POST` requests with `Content-Type: application/json` and an authenticated, email-verified Supabase user token.

### Authentication & Rate Limiting

- **Header Required:** `Authorization: Bearer <supabase_access_token>`
- **Rate Limits (`api/_lib/authAndLimit.ts`):**
  - **15 requests / 60s** per authenticated user ID (`X-RateLimit-Limit`, `X-RateLimit-Remaining`)
  - **30 requests / 60s** per client IP address
- **Common Error Codes:**
  - `400` — Validation error (invalid category, difficulty, prompt/answer length, or malformed JSON)
  - `401` — Missing, invalid, or expired Supabase session token
  - `403` — Email verification required (`email_confirmed_at` / `confirmed_at` not set)
  - `405` — Non-POST HTTP method
  - `429` — Rate limit exceeded (includes `Retry-After` header and `retryAfterSeconds`)
  - `502` / `503` / `504` — Cloud AI key missing/rejected, upstream model unavailable, or request timeout

### Endpoint Reference

| Endpoint | Purpose | Request Body | Success Response (`200 OK`) |
| :--- | :--- | :--- | :--- |
| `POST /api/ai/generate-questions` | Generate 3 initial questions or 1 adaptive follow-up | `{ category, difficulty, count?, mode?, previousPrompt?, previousAnswer? }` | `{ questions: GeneratedQuestionDTO[] }` |
| `POST /api/ai/evaluate-answer` | Score and critique a candidate's written answer | `{ category, difficulty, prompt, answer }` | `{ evaluation: AnswerEvaluationDTO }` |
| `POST /api/ai/explain-concept` | Explain a technical topic with examples & pitfalls | `{ topic, category?, level? }` | `{ explanation: ConceptExplanationDTO }` |

<details>
<summary><strong>Example Request & Response Payloads</strong></summary>

**Generate Questions (`POST /api/ai/generate-questions`)**

```json
// Request
{
  "category": "DSA",
  "difficulty": "Intermediate",
  "count": 3,
  "mode": "initial"
}

// Response
{
  "questions": [
    {
      "id": "q-1",
      "prompt": "Explain how you would detect a cycle in a directed graph vs. an undirected graph and compare time/space complexity.",
      "focusArea": "Graph Traversal",
      "expectedTopics": ["DFS", "Recursion Stack", "Union-Find", "O(V + E)"]
    }
  ]
}
```

**Evaluate Answer (`POST /api/ai/evaluate-answer`)**

```json
// Request
{
  "category": "DSA",
  "difficulty": "Intermediate",
  "prompt": "How does a hash table handle collisions using separate chaining vs open addressing?",
  "answer": "Separate chaining stores a linked list or bucket at each slot..."
}

// Response
{
  "evaluation": {
    "score": 84,
    "feedback": "Clear explanation of bucket storage and probing trade-offs.",
    "strengths": ["Accurately contrasted cache locality and load factor impact"],
    "weaknesses": ["Did not mention tombstone handling during deletion in open addressing"],
    "idealAnswer": "...",
    "tips": ["Discuss resizing thresholds and worst-case O(n) lookup"],
    "followUpPrompt": "How would you implement deletion cleanly in linear probing?"
  }
}
```

</details>

---

## Screenshots and Demo

> **Media Placeholders:** No screenshot assets are currently committed to the repository. Capture and place screenshots in a `docs/screenshots/` directory (for example) and update the image paths below before publishing.

| View | Preview Placeholder |
| :--- | :--- |
| **Landing & Workspace Overview** | `![Dashboard Overview](docs/screenshots/dashboard-placeholder.png)` |
| **AI Mock Interview & Evaluation** | `![AI Practice Studio](docs/screenshots/practice-placeholder.png)` |
| **Skill Certificate & PDF Preview** | `![Certificate Export](docs/screenshots/certificate-placeholder.png)` |
| **History & Learning Guides** | `![History and Guides](docs/screenshots/history-guides-placeholder.png)` |

---

## Testing and Verification

### Verified Commands

The repository currently uses TypeScript compilation and `oxlint` static checks (no automated unit test suite or `vitest`/`jest` script is configured in `package.json`):

| Check | Command | Observed Scope & Status |
| :--- | :--- | :--- |
| **TypeScript + Production Bundle** | `npm run build` | Runs `tsc -b && vite build`; builds cleanly with exit code `0`. |
| **Static Linting** | `npm run lint` | Runs `oxlint` across project source files; `0` warnings and `0` errors. |

### Manual End-to-End Flows Verified During Development

- Authenticated interview generation (`DSA → Intermediate`), answer evaluation, and Supabase persistence (`interviews` & `interview_answers`).
- Explicit certificate issuance (`>= 75%`), PDF 1.4 export (`certificatePdf.ts`), and print-only isolation (`CertifyPage.tsx`).
- Profile full-name updates syncing across Supabase `profiles`, auth metadata, UI header, and certificates.

---

## Future Enhancements

- [ ] Add automated unit & integration tests (e.g., Vitest + Playwright) in CI.
- [ ] Add per-session AI model/provider selection controls in Settings.
- [ ] Migrate `/resume`, `/guides` prep-kit progress, and `/settings` preferences from `localStorage` to Supabase tables.
- [ ] Replace seeded leaderboard data (`DEMO_LEADERBOARD`) with a privacy-safe Supabase view/RPC aggregation.
- [ ] Add sandboxed code runner support inside mock interviews and contests.

---

## Contributing

Contributions are welcome! To propose improvements:

1. **Fork** the repository (`https://github.com/24A31A05EQ/TECHNICAL_INTERVIEW_ASSISTANT`).
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Make focused edits while preserving existing RLS boundaries and keeping secrets out of client bundles.
4. Run checks before committing:
   ```bash
   npm run lint
   npm run build
   ```
5. Open a Pull Request describing the changes and verification steps.

---

## License

> **License Placeholder:** No `LICENSE` file is currently present in the root of this repository (`package.json` sets `"private": true`). Add a `LICENSE` file (such as MIT or Apache-2.0) and update this section before distributing publicly.

---

## Contact

- **Repository:** [github.com/24A31A05EQ/TECHNICAL_INTERVIEW_ASSISTANT](https://github.com/24A31A05EQ/TECHNICAL_INTERVIEW_ASSISTANT)
- **Issues & Bug Reports:** [Open an Issue](https://github.com/24A31A05EQ/TECHNICAL_INTERVIEW_ASSISTANT/issues)
- **Maintainer:** Palli Victoria Flowrance.
