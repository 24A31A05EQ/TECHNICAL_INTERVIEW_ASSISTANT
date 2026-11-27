-- PostgreSQL schema for AI-Powered Technical Interview Preparation Assistant
-- Compatible with Supabase (PostgreSQL 15+) and pgAdmin 4

-- 1. Stores each interview practice session
CREATE TABLE IF NOT EXISTS interview_sessions (
    id BIGSERIAL PRIMARY KEY,
    topic VARCHAR(100) NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED')),
    overall_score NUMERIC(4, 2) CHECK (overall_score IS NULL OR (overall_score >= 0 AND overall_score <= 10)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

-- 2. Stores AI-generated questions belonging to a session
CREATE TABLE IF NOT EXISTS interview_questions (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
    question_order INTEGER NOT NULL CHECK (question_order > 0),
    question_text TEXT NOT NULL,
    expected_concepts TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_session_question_order UNIQUE (session_id, question_order)
);

-- 3. Stores the user's submitted answer and AI feedback for each question
CREATE TABLE IF NOT EXISTS user_answers (
    id BIGSERIAL PRIMARY KEY,
    question_id BIGINT NOT NULL UNIQUE REFERENCES interview_questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    ai_feedback TEXT,
    strengths TEXT,
    improvements TEXT,
    score INTEGER CHECK (score IS NULL OR (score BETWEEN 0 AND 10)),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries (listing recent sessions, loading questions for a session)
CREATE INDEX IF NOT EXISTS idx_interview_sessions_created_at
    ON interview_sessions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_interview_questions_session_id
    ON interview_questions (session_id);
