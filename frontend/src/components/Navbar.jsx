import { NavLink } from 'react-router-dom';

export default function Navbar({
  activeSessionId,
  user,
  onLogout,
  isLoggingOut = false
}) {
  const practicePath = activeSessionId ? `/practice/${activeSessionId}` : '/practice';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={user ? '/' : '/login'} className="brand">
          <span className="brand-mark">AI</span>
          <span>Interview Prep Assistant</span>
        </NavLink>

        {user ? (
          <div className="navbar-right">
            <nav className="nav-links" aria-label="Main navigation">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                New Practice
              </NavLink>
              <NavLink
                to={practicePath}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Interview Session
              </NavLink>
              <NavLink
                to="/history"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                History
              </NavLink>
            </nav>

            <div className="navbar-user">
              <span className="user-email" title={user.email}>
                {user.email}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={isLoggingOut}
                onClick={onLogout}
              >
                {isLoggingOut ? 'Logging out...' : 'Log Out'}
              </button>
            </div>
          </div>
        ) : (
          <nav className="nav-links" aria-label="Authentication navigation">
            <NavLink
              to="/login"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Log In
            </NavLink>
            <NavLink
              to="/signup"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Sign Up
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}
