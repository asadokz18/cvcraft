/** Empty state with a small inline illustration (stack of blank CV pages + highlighter). */
export default function EmptyState({ title, message, action, variant = 'docs' }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-ink-200 px-6 py-14 text-center dark:border-ink-700">
      <svg width="148" height="112" viewBox="0 0 148 112" fill="none" aria-hidden="true">
        <rect x="38" y="14" width="62" height="82" rx="6" transform="rotate(-8 38 14)" className="fill-ink-100 dark:fill-ink-700" />
        <rect x="46" y="10" width="62" height="82" rx="6" className="fill-white stroke-ink-200 dark:fill-ink-800 dark:stroke-ink-600" strokeWidth="2" />
        <circle cx="62" cy="28" r="7" className="fill-cobalt-100 dark:fill-cobalt-500/30" />
        <rect x="74" y="24" width="24" height="4" rx="2" className="fill-ink-200 dark:fill-ink-600" />
        <rect x="74" y="31" width="16" height="3" rx="1.5" className="fill-ink-100 dark:fill-ink-700" />
        {variant === 'search' ? (
          <><circle cx="77" cy="58" r="12" className="stroke-cobalt-500" strokeWidth="3" /><path d="m86 67 9 9" className="stroke-cobalt-500" strokeWidth="3" strokeLinecap="round" /></>
        ) : (
          <>
            <rect x="54" y="46" width="46" height="5" rx="1.5" fill="#FFD84D" />
            <rect x="54" y="56" width="38" height="3" rx="1.5" className="fill-ink-100 dark:fill-ink-700" />
            <rect x="54" y="64" width="44" height="3" rx="1.5" className="fill-ink-100 dark:fill-ink-700" />
            <rect x="54" y="72" width="30" height="3" rx="1.5" className="fill-ink-100 dark:fill-ink-700" />
          </>
        )}
        <path d="M112 70l14-14 6 6-14 14-8 2z" fill="#FFD84D" stroke="#121A33" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-ink-500 dark:text-ink-300">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
