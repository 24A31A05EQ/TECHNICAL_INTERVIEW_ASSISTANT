import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FeedbackCard from '../components/FeedbackCard';
import QuestionCard from '../components/QuestionCard';
import StatusBadge from '../components/StatusBadge';
import {
  generateAdditionalQuestions,
  getSession,
  submitAnswer
} from '../services/interviewApi';

export default function PracticePage({ activeSession, onSessionUpdated }) {
  const { sessionId } = useParams();
  const targetSessionId = sessionId ? Number(sessionId) : activeSession?.id ?? null;

  const [session, setSession] = useState(() =>
    activeSession && activeSession.id === targetSessionId ? activeSession : null
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);

  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);
  const [actionError, setActionError] = useState('');
  const [validationError, setValidationError] = useState('');

  const fetchSessionDetails = useCallback(
    async (id) => {
      if (!id || Number.isNaN(id)) {
        setLoadError('Invalid interview session ID.');
        return;
      }

      setIsLoadingSession(true);
      setLoadError('');
      try {
        const fetched = await getSession(id);
        setSession(fetched);
        onSessionUpdated(fetched);
      } catch (err) {
        setLoadError(err.message || 'Failed to load interview session.');
      } finally {
        setIsLoadingSession(false);
      }
    },
    [onSessionUpdated]
  );

  useEffect(() => {
    setCurrentIndex(0);
    setDraftAnswer('');
    setShowHint(false);
    setActionError('');
    setValidationError('');

    if (!targetSessionId) {
      setSession(null);
      setLoadError('');
      return;
    }

    if (activeSession && activeSession.id === targetSessionId) {
      setSession(activeSession);
      setLoadError('');
      return;
    }

    fetchSessionDetails(targetSessionId);
  }, [targetSessionId, activeSession, fetchSessionDetails]);

  if (!targetSessionId) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
        <h2 style={{ marginTop: 0 }}>No Active Interview Session</h2>
        <p className="muted-text" style={{ maxWidth: '480px', margin: '0 auto 1.5rem' }}>
          Start a new practice session from the home page, or open an existing session from your
          saved history.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Configure New Session
          </Link>
          <Link to="/history" className="btn btn-secondary">
            Browse Session History
          </Link>
        </div>
      </div>
    );
  }

  if (isLoadingSession && !session) {
    return (
      <div className="card loading-box" role="status">
        Loading interview session...
      </div>
    );
  }

  if (loadError && !session) {
    return (
      <div className="card">
        <div className="alert alert-error" role="alert">
          {loadError}
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => fetchSessionDetails(targetSessionId)}
          >
            Retry
          </button>
          <Link to="/history" className="btn btn-secondary">
            Back to History
          </Link>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const questions = session.questions || [];
  const safeIndex = Math.min(currentIndex, Math.max(0, questions.length - 1));
  const currentQuestion = questions[safeIndex];
  const answeredCount = questions.filter((q) => Boolean(q.answer)).length;
  const progressPercent =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  async function handleAnswerSubmit(event) {
    event.preventDefault();
    if (!draftAnswer.trim()) {
      setValidationError('Please write an answer before submitting.');
      return;
    }

    setValidationError('');
    setActionError('');
    setIsSubmittingAnswer(true);

    try {
      const feedback = await submitAnswer(currentQuestion.id, draftAnswer.trim());
      setDraftAnswer('');

      try {
        const refreshed = await getSession(session.id);
        setSession(refreshed);
        onSessionUpdated(refreshed);
      } catch {
        const fallbackSession = {
          ...session,
          questions: session.questions.map((q) =>
            q.id === currentQuestion.id ? { ...q, answer: feedback } : q
          )
        };
        setSession(fallbackSession);
        onSessionUpdated(fallbackSession);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to evaluate your answer.');
    } finally {
      setIsSubmittingAnswer(false);
    }
  }

  async function handleGenerateMoreQuestion() {
    setActionError('');
    setIsGeneratingMore(true);

    try {
      const addedQuestions = await generateAdditionalQuestions(session.id, 1);
      const nextQuestionIndex = questions.length;

      try {
        const refreshed = await getSession(session.id);
        setSession(refreshed);
        onSessionUpdated(refreshed);
      } catch {
        const fallbackSession = {
          ...session,
          status: 'IN_PROGRESS',
          overallScore: null,
          completedAt: null,
          questions: [...questions, ...addedQuestions]
        };
        setSession(fallbackSession);
        onSessionUpdated(fallbackSession);
      }

      if (addedQuestions.length > 0) {
        setCurrentIndex(nextQuestionIndex);
        setDraftAnswer('');
        setShowHint(false);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to generate an additional question.');
    } finally {
      setIsGeneratingMore(false);
    }
  }

  function goToQuestion(nextIndex) {
    setCurrentIndex(nextIndex);
    setDraftAnswer('');
    setShowHint(false);
    setActionError('');
    setValidationError('');
  }

  return (
    <div>
      <div className="practice-header">
        <div>
          <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.5rem' }}>{session.topic}</h1>
          <div className="practice-meta">
            <StatusBadge value={session.difficulty} />
            <StatusBadge value={session.status} />
            <span className="muted-text" style={{ fontSize: '0.9rem' }}>
              {answeredCount} of {questions.length} answered
            </span>
            {session.overallScore !== null && session.overallScore !== undefined && (
              <span className="score-pill">Overall: {session.overallScore} / 10</span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isGeneratingMore || isSubmittingAnswer}
            onClick={handleGenerateMoreQuestion}
          >
            {isGeneratingMore ? 'Generating Question...' : '+ Add Question'}
          </button>
          <Link to="/history" className="btn btn-secondary">
            View Session History
          </Link>
        </div>
      </div>

      <div
        className="progress-bar"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p className="muted-text" style={{ marginTop: 0 }}>
            This session does not have any questions yet.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isGeneratingMore}
            onClick={handleGenerateMoreQuestion}
          >
            {isGeneratingMore ? 'Generating Question...' : 'Generate First Question'}
          </button>
        </div>
      ) : (
        <div className="practice-stack">
          <QuestionCard
            question={currentQuestion}
            totalQuestions={questions.length}
            showHint={showHint}
            onToggleHint={() => setShowHint((prev) => !prev)}
          />

          {currentQuestion.answer ? (
            <>
              <section className="card">
                <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Your Submitted Answer</h3>
                <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {currentQuestion.answer.answerText}
                </p>
              </section>
              <FeedbackCard feedback={currentQuestion.answer} />
            </>
          ) : (
            <form className="card" onSubmit={handleAnswerSubmit} noValidate>
              <label className="form-label" htmlFor="answer-textarea">
                Your Answer
              </label>
              <textarea
                id="answer-textarea"
                className="form-textarea"
                placeholder="Write your technical explanation clearly, covering key concepts and trade-offs..."
                disabled={isSubmittingAnswer}
                value={draftAnswer}
                onChange={(e) => {
                  setDraftAnswer(e.target.value);
                  if (validationError) setValidationError('');
                }}
              />
              {validationError && <p className="error-text">{validationError}</p>}

              <div className="actions-row">
                <span className="muted-text" style={{ fontSize: '0.85rem' }}>
                  Tip: Include examples or trade-offs for a higher score.
                </span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmittingAnswer}
                >
                  {isSubmittingAnswer
                    ? 'Evaluating Answer with Gemini...'
                    : 'Submit Answer for Feedback'}
                </button>
              </div>
            </form>
          )}

          <div className="actions-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={safeIndex === 0}
              onClick={() => goToQuestion(safeIndex - 1)}
            >
              Previous Question
            </button>

            {safeIndex < questions.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => goToQuestion(safeIndex + 1)}
              >
                Next Question
              </button>
            ) : (
              <Link to="/" className="btn btn-primary">
                Start Another Session
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
