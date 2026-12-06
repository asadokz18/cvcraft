import { Outlet } from 'react-router-dom';
import Logo, { LogoMark } from '../components/common/Logo';
import ThemeToggle from '../components/layout/ThemeToggle';
import { useCatalog } from '../context/CatalogContext';

/** Split-screen layout for login, register and password pages. */
export default function AuthLayout() {
  const { templates, categories } = useCatalog();
  const templateCount = templates.length || 25;
  const professionCount = categories.length || 24;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>
        <div className="flex flex-1 items-center justify-center py-10"><div className="w-full max-w-md"><Outlet /></div></div>
      </div>
      <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-cobalt-500/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-marker/10 blur-3xl" />
        <LogoMark size={52} />
        <div className="relative">
          <h2 className="font-display text-5xl font-extrabold leading-[1.05]">Build your CV.<br /><span className="text-marker">Shape your future.</span></h2>
          <p className="mt-5 max-w-md text-ink-300">{professionCount} professions, {templateCount} recruiter-ready templates, real-time preview and pixel-perfect PDF export — all in one place.</p>
        </div>
        <ul className="relative grid grid-cols-3 gap-4 text-sm">
          {[[String(templateCount), 'Templates'], [String(professionCount), 'Professions'], ['A4', 'PDF export']].map(([n, l]) => (
            <li key={l} className="rounded-2xl border border-white/10 bg-white/5 p-4"><b className="block font-display text-3xl">{n}</b><span className="text-ink-300">{l}</span></li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
