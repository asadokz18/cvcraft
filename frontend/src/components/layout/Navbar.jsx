import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../common/Logo';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/categories', label: 'Professions' },
  { to: '/templates', label: 'Templates' },
  { to: '/import', label: 'Upload CV' },
  { to: '/#how-it-works', label: 'How it works' },
  { to: '/#faq', label: 'FAQ' },
];

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname, hash]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkCls = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold transition hover:text-cobalt-600 dark:hover:text-cobalt-300 ${isActive && !hash ? 'text-cobalt-600 dark:text-cobalt-300' : 'text-ink-600 dark:text-ink-200'}`;
  return (
    <header className={`sticky top-0 z-50 transition ${scrolled || open ? 'border-b border-ink-100 bg-white/90 backdrop-blur-lg dark:border-ink-800 dark:bg-ink-950/90' : 'bg-transparent'}`}>
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (l.to.includes('#')
            ? <Link key={l.to} to={l.to} className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-600 transition hover:text-cobalt-600 dark:text-ink-200 dark:hover:text-cobalt-300">{l.label}</Link>
            : <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>))}
        </div>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {isAuthenticated ? (
            <><Link to="/categories" className="btn-primary hidden sm:inline-flex">Create CV</Link><UserMenu /></>
          ) : (
            <>
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>
              <Link to="/categories" className="btn-primary hidden sm:inline-flex">Create Your CV</Link>
            </>
          )}
          <button type="button" className="btn-ghost p-2.5 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="container-page animate-rise pb-5 [animation-duration:.3s] md:hidden">
          <div className="flex flex-col gap-1 border-t border-ink-100 pt-3 dark:border-ink-800">
            {LINKS.map((l) => <Link key={l.to} to={l.to} className="rounded-xl px-3 py-3 font-semibold hover:bg-ink-50 dark:hover:bg-ink-800">{l.label}</Link>)}
            {isAuthenticated
              ? <Link to="/dashboard" className="rounded-xl px-3 py-3 font-semibold hover:bg-ink-50 dark:hover:bg-ink-800">Dashboard</Link>
              : <Link to="/login" className="rounded-xl px-3 py-3 font-semibold hover:bg-ink-50 dark:hover:bg-ink-800">Log in</Link>}
            <Link to="/categories" className="btn-primary mt-2 py-3">Create Your CV</Link>
          </div>
        </div>
      )}
    </header>
  );
}
