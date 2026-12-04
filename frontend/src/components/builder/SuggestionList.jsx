import { Plus } from 'lucide-react';

/** A list of clickable text suggestions ("Use" inserts the text, which stays fully editable). */
export default function SuggestionList({ title, items, onUse, useLabel = 'Use' }) {
  if (!items?.length) return null;
  return (
    <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-700">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">{title}</p>
      <ul className="space-y-2">
        {items.map((s, i) => (
          <li key={i} className="flex items-start gap-2 rounded-lg bg-ink-50 p-2.5 text-[13px] leading-relaxed dark:bg-ink-900">
            <span className="flex-1">{s}</span>
            <button type="button" onClick={() => onUse(s)} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-bold text-cobalt-600 shadow-card hover:bg-cobalt-50 dark:bg-ink-800 dark:text-cobalt-300"><Plus size={12} />{useLabel}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
