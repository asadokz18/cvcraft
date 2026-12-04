import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import Logo from '../common/Logo';
import { useCatalog } from '../../context/CatalogContext';

export default function Footer() {
  const { categories, settings } = useCatalog();
  const col = 'text-sm text-ink-300 transition hover:text-white';
  return (
    <footer className="bg-ink-950 text-white">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-ink-300">{settings.tagline}</p>
          <a href={`mailto:${settings.supportEmail}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-marker hover:underline"><Mail size={16} />{settings.supportEmail}</a>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Product</h4>
          <ul className="space-y-2.5">
            <li><Link className={col} to="/categories">Create a CV</Link></li>
            <li><Link className={col} to="/templates">CV Templates</Link></li>
            <li><Link className={col} to="/templates?ats=true">ATS-friendly templates</Link></li>
            <li><Link className={col} to="/dashboard">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Popular CVs</h4>
          <ul className="space-y-2.5">
            {categories.slice(0, 5).map((c) => <li key={c.slug}><Link className={col} to={`/templates?category=${c.slug}`}>{c.name} CV</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-400">Company</h4>
          <ul className="space-y-2.5">
            <li><Link className={col} to="/#faq">FAQ</Link></li>
            <li><Link className={col} to="/privacy">Privacy Policy</Link></li>
            <li><Link className={col} to="/terms">Terms of Service</Link></li>
            <li><Link className={col} to="/register">Create an account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p>Build Your CV. Shape Your Future.</p>
        </div>
      </div>
    </footer>
  );
}
