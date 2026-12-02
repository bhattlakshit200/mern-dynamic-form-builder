import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="card empty-state">
      <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Page Not Found</h1>
      <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>
        The page you requested does not exist.
      </p>
      <Link to="/" className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
        Return to Workspace
      </Link>
    </div>
  );
}
