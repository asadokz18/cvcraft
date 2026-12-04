import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import AuthHeading from './AuthHeading';
import { Spinner } from '../../components/common/Feedback';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function VerifyEmail() {
  useDocumentTitle('Verify email');
  const { token } = useParams();
  const { setUser, isAuthenticated } = useAuth();
  const [state, setState] = useState({ status: 'loading' });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    authService.verifyEmail(token)
      .then((res) => { setState({ status: 'ok' }); if (isAuthenticated && res.user) setUser((u) => ({ ...u, isVerified: true })); })
      .catch((err) => setState({ status: 'error', message: err.message }));
  }, [token, isAuthenticated, setUser]);

  if (state.status === 'loading') return <div className="flex flex-col items-center gap-3 text-ink-400"><Spinner size={28} className="text-cobalt-500" />Verifying your email…</div>;
  return (
    <div className="text-center">
      <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${state.status === 'ok' ? 'bg-mint-soft text-mint' : 'bg-red-50 text-red-600'}`}>{state.status === 'ok' ? <CheckCircle2 size={30} /> : <XCircle size={30} />}</span>
      <AuthHeading title={state.status === 'ok' ? 'Email verified!' : 'Verification failed'} text={state.status === 'ok' ? 'Thanks for confirming your email address.' : `${state.message} You can request a new link from your dashboard.`} />
      <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn-primary w-full py-3">{isAuthenticated ? 'Go to dashboard' : 'Log in'}</Link>
    </div>
  );
}
