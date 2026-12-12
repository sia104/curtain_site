import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/ui';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className="wrap" style={{ paddingBlock: 'var(--space-9)' }}>
      <h1>This page isn’t here</h1>
      <p className="lede" style={{ marginTop: 'var(--space-5)' }}>The link may be out of date. Try the home page or go straight to the Design Studio.</p>
      <div className="hero__actions">
        <Link to="/" className="btn btn--ghost">Home</Link>
        <Link to="/studio" className="btn">Design Studio</Link>
      </div>
    </div>
  );
}
