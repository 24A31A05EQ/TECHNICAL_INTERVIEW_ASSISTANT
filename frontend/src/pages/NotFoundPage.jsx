import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
      <h1 style={{ marginTop: 0 }}>Page Not Found</h1>
      <p className="muted-text">The page you requested does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
