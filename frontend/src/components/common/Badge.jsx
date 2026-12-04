const TONES = {
  premium: 'bg-marker text-ink',
  free: 'bg-mint-soft text-mint dark:bg-mint/20 dark:text-emerald-300',
  ats: 'bg-ink text-white dark:bg-white dark:text-ink',
  info: 'bg-cobalt-50 text-cobalt-700 dark:bg-cobalt-500/15 dark:text-cobalt-200',
  neutral: 'bg-ink-100 text-ink-600 dark:bg-ink-700 dark:text-ink-200',
  danger: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
};

export default function Badge({ tone = 'neutral', children, className = '' }) {
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${TONES[tone]} ${className}`}>{children}</span>;
}
