export default function FeedbackCard({ feedback }) {
  if (!feedback) {
    return null;
  }

  return (
    <section className="card" aria-label="AI Feedback">
      <div className="feedback-header">
        <div>
          <h3 style={{ margin: 0 }}>AI Answer Evaluation</h3>
          <p className="muted-text" style={{ margin: '0.2rem 0 0', fontSize: '0.88rem' }}>
            Review your score, strengths, and suggested improvements.
          </p>
        </div>
        <span className="score-pill">{feedback.score} / 10</span>
      </div>

      <p style={{ margin: 0 }}>{feedback.aiFeedback}</p>

      <div className="feedback-grid">
        <div className="feedback-box feedback-strengths">
          <h4>Strengths</h4>
          <p>{feedback.strengths}</p>
        </div>

        <div className="feedback-box feedback-improvements">
          <h4>Areas to Improve</h4>
          <p>{feedback.improvements}</p>
        </div>
      </div>
    </section>
  );
}
