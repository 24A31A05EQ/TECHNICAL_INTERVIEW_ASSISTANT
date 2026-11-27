import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading, authError, isConfigured, signIn, signUp } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMessage('');
    setSuccessMessage('');
  }, [initialMode]);

  if (isLoading) {
    return (
      <div className="card loading-box" role="status">
        Checking your authentication session...
      </div>
    );
  }

  if (user) {
    const destination = location.state?.from?.pathname || '/';
    return <Navigate to={destination} replace />;
  }

  const isSignUp = mode === 'signup';

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrorMessage('');
    setSuccessMessage('');
    navigate(nextMode === 'signup' ? '/signup' : '/login', {
      replace: true,
      state: location.state
    });
  }

  function validateForm() {
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (isSignUp && password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        const result = await signUp({ email, password });
        if (result.requiresEmailConfirmation) {
          setSuccessMessage(
            'Account created! Please check your email inbox and click the confirmation link before logging in.'
          );
          setPassword('');
          setConfirmPassword('');
        } else {
          const destination = location.state?.from?.pathname || '/';
          navigate(destination, { replace: true });
        }
      } else {
        await signIn({ email, password });
        const destination = location.state?.from?.pathname || '/';
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            className={`auth-tab${!isSignUp ? ' active' : ''}`}
            disabled={isSubmitting}
            onClick={() => switchMode('login')}
          >
            Log In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            className={`auth-tab${isSignUp ? ' active' : ''}`}
            disabled={isSubmitting}
            onClick={() => switchMode('signup')}
          >
            Sign Up
          </button>
        </div>

        <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.5rem' }}>
          {isSignUp ? 'Create Your Account' : 'Welcome Back'}
        </h1>
        <p className="muted-text" style={{ marginTop: 0, marginBottom: '1.25rem', fontSize: '0.92rem' }}>
          {isSignUp
            ? 'Sign up with your email and password to access the AI Interview Preparation Assistant.'
            : 'Log in to start practice sessions and review your saved interview history.'}
        </p>

        {authError && (
          <div className="alert alert-error" role="alert">
            {authError}
          </div>
        )}

        {errorMessage && (
          <div className="alert alert-error" role="alert">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              className="form-input"
              placeholder="you@example.com"
              disabled={isSubmitting || !isConfigured}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              className="form-input"
              placeholder="Minimum 6 characters"
              disabled={isSubmitting || !isConfigured}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
            />
          </div>

          {isSignUp && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-confirm-password">
                Confirm Password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                autoComplete="new-password"
                className="form-input"
                placeholder="Re-enter your password"
                disabled={isSubmitting || !isConfigured}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={isSubmitting || !isConfigured}
          >
            {isSubmitting
              ? isSignUp
                ? 'Creating Account...'
                : 'Signing In...'
              : isSignUp
                ? 'Create Account'
                : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
