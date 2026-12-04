import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from './Feedback';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export function GuestOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const params = new URLSearchParams(useLocation().search);
  if (loading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to={params.get('redirect') || '/dashboard'} replace />;
  return children;
}

/** Scrolls to the top on navigation, or to the #hash target when present. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(hash.slice(1));
      if (el || ++tries > 20) { clearInterval(timer); el?.scrollIntoView({ behavior: 'smooth' }); }
    }, 100);
    return () => clearInterval(timer);
  }, [pathname, hash]);
  return null;
}
