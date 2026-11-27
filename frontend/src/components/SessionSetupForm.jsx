import { useState } from 'react';
import { DIFFICULTIES, SUGGESTED_TOPICS } from '../services/interviewConstants';

export default function SessionSetupForm({
  onStartSession,
  isSubmitting = false,
  apiError = ''
}) {
  const [topic, setTopic] = useState('Java & Spring Boot');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [questionCount, setQuestionCount] = useState(3);
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!topic.trim()) {
      setValidationError('Please enter or select an interview topic.');
      return;
    }

    setValidationError('');
    onStartSession({
      topic: topic.trim(),
      difficulty,
      questionCount: Number(questionCount)
    });
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2 style={{ marginTop: 0, marginBottom: '0.35rem' }}>Start a Practice Session</h2>
      <p className="muted-text" style={{ marginTop: 0, marginBottom: '1.25rem', fontSize: '0.92rem' }}>
        Choose a topic, difficulty, and number of AI-generated questions.
      </p>

      <div className="form-group">
        <label className="form-label" htmlFor="topic-input">
          Technical Topic
        </label>
        <div className="topic-pills" role="group" aria-label="Suggested topics">
          {SUGGESTED_TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isSubmitting}
              className={`topic-pill${topic === item ? ' selected' : ''}`}
              onClick={() => {
                setTopic(item);
                setValidationError('');
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <input
          id="topic-input"
          type="text"
          className="form-input"
          placeholder="Or type any topic, e.g. REST APIs"
          maxLength={100}
          disabled={isSubmitting}
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            if (validationError) setValidationError('');
          }}
        />
        {validationError && <p className="error-text">{validationError}</p>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="difficulty-select">
            Difficulty
          </label>
          <select
            id="difficulty-select"
            className="form-select"
            disabled={isSubmitting}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            {DIFFICULTIES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="count-select">
            Questions
          </label>
          <select
            id="count-select"
            className="form-select"
            disabled={isSubmitting}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((num) => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'Question' : 'Questions'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {apiError && (
        <div className="alert alert-error" role="alert">
          {apiError}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary"
        style={{ width: '100%' }}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Generating Questions with Gemini...' : 'Begin Interview Practice'}
      </button>
    </form>
  );
}
