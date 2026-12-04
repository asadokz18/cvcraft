import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container-page py-20">
      <EmptyState variant="search" title="404 – Page not found" message="The page you're looking for doesn't exist or has moved." action={<div className="flex gap-2"><Link to="/" className="btn-outline">Go home</Link><Link to="/categories" className="btn-primary">Create a CV</Link></div>} />
    </div>
  );
}
