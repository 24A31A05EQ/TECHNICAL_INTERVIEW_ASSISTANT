-- Optional sample data to test your tables in Supabase SQL Editor or pgAdmin
-- Run schema.sql first before running this file.

WITH inserted_session AS (
    INSERT INTO interview_sessions (topic, difficulty, status, overall_score, completed_at)
    VALUES ('Java & Spring Boot', 'MEDIUM', 'COMPLETED', 8.00, NOW())
    RETURNING id
),
inserted_question AS (
    INSERT INTO interview_questions (session_id, question_order, question_text, expected_concepts)
    SELECT
        id,
        1,
        'What is the difference between @Component, @Service, and @Repository in Spring Boot?',
        'Stereotype annotations, component scanning, semantic layers, DataAccessException translation in @Repository'
    FROM inserted_session
    RETURNING id
)
INSERT INTO user_answers (question_id, answer_text, ai_feedback, strengths, improvements, score)
SELECT
    id,
    'All three register a class as a Spring bean during component scanning. @Service marks business logic and @Repository marks database access.',
    'Good core understanding of stereotype annotations and layering.',
    'Correctly identified component scanning and semantic roles.',
    'Mention that @Repository also enables automatic persistence exception translation into Spring DataAccessException.',
    8
FROM inserted_question;

-- Verification query: inspect the joined data
SELECT
    s.id AS session_id,
    s.topic,
    s.difficulty,
    s.overall_score,
    q.question_order,
    q.question_text,
    a.score AS answer_score,
    a.ai_feedback
FROM interview_sessions s
JOIN interview_questions q ON q.session_id = s.id
LEFT JOIN user_answers a ON a.question_id = q.id
ORDER BY s.id DESC, q.question_order ASC;
