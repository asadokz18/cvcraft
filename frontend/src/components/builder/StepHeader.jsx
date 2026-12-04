import { useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';

/** Step title + collapsible resume tips. */
export default function StepHeader({ title, text, tips = [] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-5">
      <h2 className="text-xl font-extrabold">{title}</h2>
      {text && <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{text}</p>}
      {tips.length > 0 && (
        <div className="mt-3 rounded-xl bg-marker-soft/70 text-ink dark:bg-marker/10 dark:text-ink-100">
          <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold" aria-expanded={open}>
            <Lightbulb size={14} className="text-marker-deep" />Resume tips<ChevronDown size={14} className={`ml-auto transition ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && <ul className="list-disc space-y-1 px-3 pb-3 pl-7 text-xs leading-relaxed">{tips.map((t) => <li key={t}>{t}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
