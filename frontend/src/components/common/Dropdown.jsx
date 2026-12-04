import { useEffect, useRef, useState } from 'react';

/** Small accessible dropdown menu. `items`: [{ label, icon, onClick, disabled, danger, hint }] */
export default function Dropdown({ trigger, items, align = 'right', className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);
  return (
    <div className={`relative ${className}`} ref={ref}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div role="menu" className={`absolute top-full z-50 mt-2 min-w-[230px] animate-rise rounded-2xl border border-ink-100 bg-white p-1.5 shadow-lift [animation-duration:.2s] dark:border-ink-700 dark:bg-ink-800 ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {items.filter(Boolean).map((it) => (
            <button key={it.label} type="button" role="menuitem" disabled={it.disabled} onClick={() => { setOpen(false); it.onClick(); }}
              className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold transition hover:bg-ink-50 disabled:opacity-50 dark:hover:bg-ink-700 ${it.danger ? 'text-red-600' : ''}`}>
              {it.icon && <it.icon size={17} className="mt-0.5 shrink-0 text-ink-400" />}
              <span>{it.label}{it.hint && <span className="block text-xs font-normal text-ink-400">{it.hint}</span>}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
