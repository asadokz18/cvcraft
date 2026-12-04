import { ChevronLeft, ChevronRight } from 'lucide-react';

export const PageHeader = ({ title, text, action }) => (
  <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div><h1 className="text-3xl font-extrabold">{title}</h1>{text && <p className="mt-1 text-ink-500 dark:text-ink-300">{text}</p>}</div>
    {action}
  </div>
);

export const StatCard = ({ icon: Icon, label, value, sub, tone = 'cobalt' }) => {
  const tones = { cobalt: 'bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-200', mint: 'bg-mint-soft text-mint dark:bg-mint/15', marker: 'bg-marker-soft text-ink dark:bg-marker/15 dark:text-marker', ink: 'bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-100' };
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between"><p className="text-sm font-semibold text-ink-500 dark:text-ink-300">{label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon size={18} /></span></div>
      <p className="mt-3 font-display text-3xl font-extrabold tabular-nums">{Number(value || 0).toLocaleString()}</p>
      {sub && <p className="mt-1 text-xs text-ink-400">{sub}</p>}
    </div>
  );
};

/** Horizontal bar list – used for "CVs by category/template". */
export const BarList = ({ items, labelOf = (i) => i._id, max }) => {
  const top = max || Math.max(1, ...items.map((i) => i.count));
  if (!items.length) return <p className="py-6 text-center text-sm text-ink-400">No data yet.</p>;
  return (
    <ul className="space-y-2.5">
      {items.map((i) => (
        <li key={i._id || 'none'} className="text-sm">
          <div className="mb-1 flex justify-between gap-2"><span className="truncate font-medium">{labelOf(i) || '—'}</span><span className="font-bold tabular-nums">{i.count}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-700"><div className="h-full rounded-full bg-cobalt-500" style={{ width: `${(i.count / top) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
};

export const Table = ({ head, children, empty }) => (
  <div className="card overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wider text-ink-400 dark:border-ink-700 dark:bg-ink-900">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-ink-100 dark:divide-ink-700">{children}</tbody>
      </table>
    </div>
    {empty}
  </div>
);

export const Pagination = ({ page, pages, total, onPage }) => (pages > 1 ? (
  <div className="mt-4 flex items-center justify-between text-sm">
    <span className="text-ink-400">{total} total · page {page} of {pages}</span>
    <div className="flex gap-2">
      <button type="button" className="btn-outline px-3 py-1.5" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={16} />Prev</button>
      <button type="button" className="btn-outline px-3 py-1.5" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next<ChevronRight size={16} /></button>
    </div>
  </div>
) : null);

/** Splits textarea input ("a, b" or one per line) into a clean array. */
export const toList = (text, sep = /[\n,]/) => String(text || '').split(sep).map((s) => s.trim()).filter(Boolean);
