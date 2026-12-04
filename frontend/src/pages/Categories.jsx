import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import CategoryIcon from '../components/common/CategoryIcon';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton, ErrorState } from '../components/common/Feedback';
import { useCatalog } from '../context/CatalogContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Categories() {
  useDocumentTitle('Choose your profession');
  const { categories, loading, error, reload, getTemplate } = useCatalog();
  const [params] = useSearchParams();
  const presetTemplate = params.get('template');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All');

  const groups = useMemo(() => ['All', ...new Set(categories.map((c) => c.group).filter(Boolean))], [categories]);
  const filtered = categories.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.skills?.technical?.some((s) => s.toLowerCase().includes(q));
    return matchQ && (group === 'All' || c.group === group);
  });

  const categoryHref = (category) => presetTemplate
    ? `/builder?category=${encodeURIComponent(category.slug)}&template=${encodeURIComponent(presetTemplate)}`
    : `/templates?category=${encodeURIComponent(category.slug)}`;

  return (
    <div className="container-page py-10 sm:py-14">
      <ol className="mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-400" aria-label="Progress">
        <li className="text-cobalt-600 dark:text-cobalt-300">1 · Profession</li><li>→</li><li>2 · Template</li><li>→</li><li>3 · Build</li>
      </ol>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold sm:text-5xl">What do you do?</h1>
          <p className="mt-3 text-ink-500 dark:text-ink-300">Choose your profession and the builder will suggest the right skills, sections, example content and templates for you.
            {presetTemplate && <> You picked the <b className="text-ink dark:text-white">{getTemplate(presetTemplate)?.name}</b> template.</>}</p>
        </div>
        <div className="relative w-full lg:w-80">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search professions or skills…" className="field pl-10 pr-9" aria-label="Search professions" />
          {query && <button type="button" onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-400 hover:text-ink" aria-label="Clear search"><X size={15} /></button>}
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 scrollbar-thin" role="tablist" aria-label="Filter by field">
        {groups.map((g) => (
          <button key={g} type="button" role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
            className={`chip shrink-0 ${group === g ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200'}`}>{g}</button>
        ))}
      </div>

      {error ? <div className="mt-10"><ErrorState message={error} onRetry={reload} /></div> : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? <CardSkeleton count={9} className="h-60" /> : filtered.map((c, i) => (
            <article key={c.slug} className="group card flex animate-rise flex-col p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift" style={{ animationDelay: `${Math.min(i, 9) * 40}ms` }}>
              <div className="flex items-start justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-2xl text-white shadow-card transition group-hover:-rotate-6" style={{ background: c.color }}><CategoryIcon name={c.icon} size={26} /></span>
                <span className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-500 dark:bg-ink-700 dark:text-ink-300">{c.group}</span>
              </div>
              <h2 className="mt-5 text-xl font-bold">{c.name}</h2>
              <p className="mt-2 flex-1 text-sm text-ink-500 dark:text-ink-300">{c.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {c.skills?.technical?.slice(0, 3).map((s) => <span key={s} className="rounded-md bg-ink-50 px-2 py-0.5 text-xs font-medium text-ink-600 dark:bg-ink-700 dark:text-ink-200">{s}</span>)}
              </div>
              <Link to={categoryHref(c)} className="btn-primary mt-5 w-full">Select Category <ArrowRight size={16} className="transition group-hover:translate-x-1" /></Link>
            </article>
          ))}
        </div>
      )}
      {!loading && !error && !filtered.length && (
        <div className="mt-8"><EmptyState variant="search" title="No professions found" message={`Nothing matches “${query}”. Try another keyword or choose “Freelancer” for a flexible CV.`} action={<button type="button" className="btn-outline" onClick={() => { setQuery(''); setGroup('All'); }}>Clear filters</button>} /></div>
      )}
    </div>
  );
}
