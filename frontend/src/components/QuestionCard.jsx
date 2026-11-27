export default function QuestionCard({
  question,
  totalQuestions,
  showHint,
  onToggleHint
}) {
  return (
    <section className="card" aria-label="Interview Question">
      <div className="question-header">
        <span className="badge badge-neutral">
          Question {question.questionOrder} of {totalQuestions}
        </span>
        {question.expectedConcepts && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onToggleHint}
          >
            {showHint ? 'Hide Key Concepts' : 'Show Key Concepts'}
          </button>
        )}
      </div>

      <h2 className="question-text">{question.questionText}</h2>

      {showHint && question.expectedConcepts && (
        <div className="concepts-box">
          <strong>Key concepts to mention:</strong> {question.expectedConcepts}
        </div>
      )}
    </section>
  );
}
