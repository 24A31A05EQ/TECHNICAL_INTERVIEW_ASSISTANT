import { useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import HistoryPage from './pages/HistoryPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import PracticePage from './pages/PracticePage';
import { createSession } from './services/interviewApi';

function AppRoutes() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [activeSession, setActiveSession] = useState(null);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [createError, setCreateError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function handleStartSession({ topic, difficulty, questionCount }) {
    setIsCreatingSession(true);
    setCreateError('');
    try {
      const created = await createSession({ topic, difficulty, questionCount });
      setActiveSession(created);
      navigate(`/practice/${created.id}`);
    } catch (err) {
      setCreateError(err.message || 'Failed to create interview session.');
    } finally {
      setIsCreatingSession(false);
    }
  }

  const handleSessionUpdated = useCallback((updatedSession) => {
    setActiveSession(updatedSession);
  }, []);

  function handleResumeSession(sessionId) {
    if (activeSession?.id !== sessionId) {
      setActiveSession(null);
    }
    navigate(`/practice/${sessionId}`);
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError('');
    try {
      await signOut();
      setActiveSession(null);
      setCreateError('');
      navigate('/login', { replace: true });
    } catch (err) {
      setLogoutError(err.message || 'Failed to log out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="app-shell">
      <Navbar
        activeSessionId={activeSession?.id ?? null}
        user={user}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />
      <main className="main-content">
        {logoutError && (
          <div className="alert alert-error" role="alert">
            {logoutError}
          </div>
        )}
        <Routes>
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/signup" element={<AuthPage initialMode="signup" />} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={
                <HomePage
                  onStartSession={handleStartSession}
                  isCreatingSession={isCreatingSession}
                  createError={createError}
                />
              }
            />
            <Route
              path="/practice"
              element={
                <PracticePage
                  activeSession={activeSession}
                  onSessionUpdated={handleSessionUpdated}
                />
              }
            />
            <Route
              path="/practice/:sessionId"
              element={
                <PracticePage
                  activeSession={activeSession}
                  onSessionUpdated={handleSessionUpdated}
                />
              }
            />
            <Route
              path="/history"
              element={<HistoryPage onResumeSession={handleResumeSession} />}
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="footer">
        AI-Powered Technical Interview Preparation Assistant — Spring Boot + Gemini + Supabase + React
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
