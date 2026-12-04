import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../common/Logo';
import ThemeToggle from './ThemeToggle';
import { Avatar } from './UserMenu';
import { useAuth } from '../../context/AuthContext';

/** Shared app shell for the user dashboard and the admin panel. */
export default function SidebarShell({ nav, badge, homeTo, extra }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);

  const onLogout = async () => { await logout(); toast.success('You have been logged out.'); navigate('/'); };
  const linkCls = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-cobalt-500 text-white shadow-card' : 'text-ink-600 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800'}`;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <div className="flex items-center gap-2"><Logo to={homeTo} size={32} />{badge}</div>
        <button type="button" className="btn-ghost p-2 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Sidebar">
        {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}><n.icon size={18} />{n.label}</NavLink>)}
        {extra}
      </nav>
      <div className="border-t border-ink-100 p-3 dark:border-ink-800">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <Avatar user={user} size={36} />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user?.name}</p><p className="truncate text-xs text-ink-400">{user?.email}</p></div>
          <button type="button" onClick={onLogout} className="btn-ghost p-2 text-ink-400 hover:text-red-600" aria-label="Log out" title="Log out"><LogOut size={17} /></button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-rise bg-white [animation-duration:.25s] dark:bg-ink-900">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-100 bg-white/85 px-4 backdrop-blur-lg dark:border-ink-800 dark:bg-ink-950/85 sm:px-6">
        <button type="button" className="btn-ghost p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
        <div className="hidden lg:block" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/categories" className="btn-primary">+ New CV</Link>
        </div>
      </header>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8"><Outlet /></main>
    </div>
  );
}
