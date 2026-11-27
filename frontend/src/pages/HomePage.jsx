import SessionSetupForm from '../components/SessionSetupForm';

export default function HomePage({
  onStartSession,
  isCreatingSession,
  createError
}) {
  return (
    <div>
      <section className="hero">
        <div>
          <span className="hero-eyebrow">AI Technical Interview Coach</span>
          <h1 className="hero-title">
            Practice technical interviews and get instant, structured feedback.
          </h1>
          <p className="hero-subtitle">
            Select a topic and difficulty level, write your answers at your own pace,
            and review strengths and gaps to build confidence before the real interview.
          </p>

          <div className="card" style={{ backgroundColor: 'var(--surface-subtle)' }}>
            <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
              Connected to Spring Boot &amp; Google Gemini
            </strong>
            <span className="muted-text" style={{ fontSize: '0.9rem' }}>
              Creating a session calls the backend API to generate fresh interview questions
              with Gemini and saves your answers and scores in PostgreSQL.
            </span>
          </div>
        </div>

        <SessionSetupForm
          onStartSession={onStartSession}
          isSubmitting={isCreatingSession}
          apiError={createError}
        />
      </section>

      <section className="steps-grid" aria-label="How it works">
        <article className="card step-card">
          <span className="step-number">1</span>
          <h3>Choose Your Focus</h3>
          <p>Pick a technical domain like Java, Spring Boot, React, SQL, or System Design.</p>
        </article>
        <article className="card step-card">
          <span className="step-number">2</span>
          <h3>Answer Questions</h3>
          <p>Write out clear explanations just like you would in a live technical interview.</p>
        </article>
        <article className="card step-card">
          <span className="step-number">3</span>
          <h3>Review Feedback</h3>
          <p>Get a score out of 10, strengths, and concrete concepts to improve next time.</p>
        </article>
      </section>
    </div>
  );
}
