import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { getSession, listSessions } from '../services/interviewApi';

export default function HistoryPage({ onResumeSession }) {
  const [sessions, setSessions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [detailsById, setDetailsById] = useState({});
  const [loadingDetailId, setLoadingDetailId] = useState(null);
  const [detailErrorById, setDetailErrorById] = useState({});

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await listSessions();
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError(err.message || 'Failed to load interview history.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleToggleDetails(sessionId) {
    if (expandedId === sessionId) {
      setExpandedId(null);
      return;
    }

    setExpandedId(sessionId);

    if (detailsById[sessionId]) {
      return;
    }

    setLoadingDetailId(sessionId);
    setDetailErrorById((prev) => ({ ...prev, [sessionId]: '' }));
    try {
      const detail = await getSession(sessionId);
      setDetailsById((prev) => ({ ...prev, [sessionId]: detail }));
    } catch (err) {
      setDetailErrorById((prev) => ({
        ...prev,
        [sessionId]: err.message || 'Failed to load session details.'
      }));
    } finally {
      setLoadingDetailId(null);
    }
  }

  const filteredSessions = sessions.filter((session) =>
    statusFilter === 'ALL' ? true : session.status === statusFilter
  );

  return (
    <div>
      <div className="history-toolbar">
        <div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.6rem' }}>Practice History</h1>
          <p className="muted-text" style={{ margin: 0, fontSize: '0.92rem' }}>
            Review completed interviews or continue an in-progress session.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            aria-label="Filter sessions by status"
            className="form-select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={isLoading}
            onClick={loadHistory}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>

          <Link to="/" className="btn btn-primary">
            New Practice
          </Link>
        </div>
      </div>

      {loadError && (
        <div className="alert alert-error" role="alert">
          {loadError}
        </div>
      )}

      {isLoading ? (
        <div className="card loading-box" role="status">
          Loading saved interview sessions...
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p className="muted-text" style={{ marginTop: 0 }}>
            {sessions.length === 0
              ? 'No interview sessions saved yet. Start your first practice session!'
              : 'No sessions match the selected filter.'}
          </p>
          <Link to="/" className="btn btn-secondary">
            Create a Session
          </Link>
        </div>
      ) : (
        <div className="history-list">
          {filteredSessions.map((session) => {
            const isExpanded = expandedId === session.id;
            const detail = detailsById[session.id];
            const detailError = detailErrorById[session.id];
            const isLoadingDetail = loadingDetailId === session.id;
            const count = session.questionCount ?? detail?.questions?.length ?? 0;

            return (
              <article key={session.id} className="card">
                <div className="history-card-header">
                  <div>
                    <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem' }}>
                      {session.topic}
                    </h2>
                    <div className="practice-meta">
                      <StatusBadge value={session.difficulty} />
                      <StatusBadge value={session.status} />
                      <span className="muted-text" style={{ fontSize: '0.86rem' }}>
                        {count} {count === 1 ? 'question' : 'questions'}
                      </span>
                      <span className="muted-text" style={{ fontSize: '0.86rem' }}>
                        {new Date(session.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {session.overallScore !== null && session.overallScore !== undefined && (
                      <span className="score-pill">{session.overallScore} / 10</span>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleToggleDetails(session.id)}
                    >
                      {isExpanded ? 'Hide Details' : 'Review Q&A'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onResumeSession(session.id)}
                    >
                      {session.status === 'COMPLETED' ? 'Open Session' : 'Continue'}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="history-details">
                    {isLoadingDetail ? (
                      <p className="muted-text" style={{ margin: 0 }}>
                        Loading questions and feedback...
                      </p>
                    ) : detailError ? (
                      <div className="alert alert-error" role="alert" style={{ marginBottom: 0 }}>
                        {detailError}
                      </div>
                    ) : detail?.questions?.length ? (
                      detail.questions.map((question) => (
                        <div key={question.id} className="history-qa-item">
                          <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
                            Q{question.questionOrder}: {question.questionText}
                          </strong>
                          {question.answer ? (
                            <div style={{ fontSize: '0.9rem' }}>
                              <p style={{ margin: '0 0 0.35rem' }}>
                                <strong>Your answer:</strong> {question.answer.answerText}
                              </p>
                              <p style={{ margin: 0 }} className="muted-text">
                                <strong>Score:</strong> {question.answer.score}/10 —{' '}
                                {question.answer.aiFeedback}
                              </p>
                            </div>
                          ) : (
                            <span className="muted-text" style={{ fontSize: '0.88rem' }}>
                              Not answered yet.
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <span className="muted-text" style={{ fontSize: '0.88rem' }}>
                        No questions found for this session.
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
