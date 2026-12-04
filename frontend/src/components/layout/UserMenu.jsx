import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, FileText, LayoutDashboard, LogOut, Settings, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export const Avatar = ({ user, size = 36 }) => (
  user?.avatar?.url
    ? <img src={user.avatar.url} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
    : <span className="grid shrink-0 place-items-center rounded-full bg-cobalt-500 font-bold text-white" style={{ width: size, height: size, fontSize: size * 0.4 }}>{(user?.name || '?').trim().charAt(0).toUpperCase()}</span>
);

export default function UserMenu() {
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const onLogout = async () => { await logout(); toast.success('You have been logged out.'); navigate('/'); };
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-ink-50 dark:hover:bg-ink-700';
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-ink-100 dark:hover:bg-ink-700" aria-expanded={open} aria-haspopup="menu">
        <Avatar user={user} size={32} />
        <ChevronDown size={15} className="text-ink-400" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 animate-rise rounded-2xl border border-ink-100 bg-white p-2 shadow-lift [animation-duration:.25s] dark:border-ink-700 dark:bg-ink-800" onClick={() => setOpen(false)}>
          <div className="border-b border-ink-100 px-3 pb-2.5 pt-1 dark:border-ink-700">
            <p className="truncate font-bold">{user.name}</p>
            <p className="truncate text-xs text-ink-400">{user.email}</p>
          </div>
          <div className="pt-1.5">
            <Link to="/dashboard" className={item}><LayoutDashboard size={16} />Dashboard</Link>
            <Link to="/dashboard/cvs" className={item}><FileText size={16} />My CVs</Link>
            <Link to="/dashboard/settings" className={item}><Settings size={16} />Account settings</Link>
            {isAdmin && <Link to="/admin" className={item}><Shield size={16} />Admin panel</Link>}
            <button type="button" onClick={onLogout} className={`${item} text-red-600`}><LogOut size={16} />Log out</button>
          </div>
        </div>
      )}
    </div>
  );
}
