# AI-Powered Technical Interview Preparation Assistant

A full-stack web application designed to help developers practice technical interviews with AI-generated questions, submit their answers, and receive structured AI feedback while tracking practice history.

## Purpose

Preparing for technical interviews often lacks realistic, interactive feedback. This project provides a guided practice environment where users can choose interview topics and difficulty levels, answer technical questions, review AI-generated evaluations, and revisit past sessions.

## Planned Main Features

- **Topic & Difficulty Selection:** Practice across technical subjects (e.g., Data Structures, Algorithms, Java, Spring Boot, React, Databases, System Design) at different difficulty levels.
- **AI-Generated Questions:** Dynamically generate relevant technical interview questions via an AI API.
- **Answer Submission & AI Feedback:** Submit responses and receive constructive feedback, strengths, areas for improvement, and sample guidance.
- **Interview Session History:** Persist questions, user answers, and feedback in PostgreSQL so users can review their progress over time.

## Planned Technology Stack

- **Frontend:** React, Vite, JavaScript, CSS
- **Backend:** Java 21, Spring Boot (developed in IntelliJ IDEA)
- **Database:** PostgreSQL hosted on Supabase (managed with pgAdmin)
- **AI Integration:** External AI API for question generation and answer evaluation
- **Version Control:** Git & GitHub
- **Frontend Deployment:** Vercel

## Project Structure

```text
AI-Interview-Preparation-Assistant/
├── .env.example               # Placeholder environment variables template
├── .gitignore
├── README.md
├── database/                  # PostgreSQL schema, optional seed data, and Supabase/pgAdmin guide
│   ├── README.md
│   ├── schema.sql
│   └── seed.sql
├── frontend/                  # React + Vite + JavaScript application
│   ├── .env.example           # Frontend API & Supabase Auth env var template
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js         # Vite dev server & /api proxy to Spring Boot (8080)
│   └── src/
│       ├── components/        # Reusable UI components (Navbar, ProtectedRoute, SessionSetupForm, QuestionCard, FeedbackCard)
│       ├── context/           # AuthContext for Supabase session persistence
│       ├── lib/               # Supabase client configuration (supabase.js)
│       ├── pages/             # Routed pages (AuthPage, HomePage, PracticePage, HistoryPage, NotFoundPage)
│       ├── services/          # Centralized Spring Boot API client, authService, & constants
│       ├── styles/            # Responsive CSS stylesheets (global, layout, pages)
│       ├── App.jsx
│       └── main.jsx
└── backend/                   # Java 21 + Spring Boot application
    ├── pom.xml                # Maven build & dependencies
    └── src/
        ├── main/
        │   ├── java/com/interviewassistant/
        │   │   ├── config/        # CORS & Google Gemini configuration properties
        │   │   ├── controller/    # REST endpoints (health, sessions, answers)
        │   │   ├── dto/           # API & AI request/response payloads
        │   │   ├── exception/     # Custom exceptions & global error handler
        │   │   ├── model/         # JPA entities matching PostgreSQL tables
        │   │   ├── repository/    # Spring Data JPA repositories
        │   │   └── service/       # Business logic & Google Gemini REST client
        │   └── resources/
        │       └── application.properties
        └── test/                  # Unit & integration tests (H2 + mocked AI client)
```

## Development Status

Currently in **Phase 8: Supabase Authentication Integration** — Email/password sign-up, login, logout, persistent sessions, and protected dashboard routes are integrated into the React frontend via `@supabase/supabase-js`.

## Running Locally

Both applications use consistent local ports:
- **Backend (Spring Boot):** `http://localhost:8080` (`SERVER_PORT=8080` in `backend/src/main/resources/application.properties`)
- **Frontend (React + Vite):** `http://localhost:5173` (proxies `/api/*` to `http://localhost:8080` via `frontend/vite.config.js`)

### 1. Database & Environment Variables

1. Follow [database/README.md](./database/README.md) to create your Supabase PostgreSQL project and run `database/schema.sql`.
2. Use [.env.example](./.env.example) as the reference for required backend environment variables:
   - `JDBC_DATABASE_URL` (or `DB_HOST`, `DB_PORT`, `DB_NAME`)
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `GEMINI_API_KEY`
   - Optional: `GEMINI_MODEL` (defaults to `gemini-2.5-flash`), `SERVER_PORT` (defaults to `8080`), `FRONTEND_ORIGIN` (defaults to `http://localhost:5173,http://127.0.0.1:5173`)
3. Copy `frontend/.env.example` to `frontend/.env` and set your Supabase Auth public variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`). Optionally set `VITE_API_BASE_URL=http://localhost:8080` (if omitted, Vite proxies `/api` to `http://localhost:8080`).

### 2. Start the Backend (Port 8080)

- **IntelliJ IDEA:** Open `backend/` as a Maven project, add the environment variables above to the `InterviewAssistantApplication` Run Configuration, and click **Run**.
- **PowerShell:**
  ```powershell
  cd backend
  $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
  $env:JDBC_DATABASE_URL = "jdbc:postgresql://<your-supabase-host>:5432/postgres?sslmode=require"
  $env:DB_USERNAME = "<your-db-username>"
  $env:DB_PASSWORD = "<your-db-password>"
  $env:GEMINI_API_KEY = "<your-gemini-api-key>"
  & "C:\Program Files\JetBrains\IntelliJ IDEA 2026.3.0.1\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" spring-boot:run
  ```

### 3. Start the Frontend (Port 5173)

In a second terminal:
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.
