import { Loader2 } from 'lucide-react';

export const Spinner = ({ size = 18, className = '' }) => <Loader2 size={size} className={`animate-spin ${className}`} />;

export const Skeleton = ({ className = '' }) => (
  <div className={`relative overflow-hidden rounded-lg bg-ink-100 dark:bg-ink-700 ${className}`}>
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/10" />
  </div>
);

export const CardSkeleton = ({ count = 6, className = 'h-56' }) => (
  <>{Array.from({ length: count }).map((_, i) => <Skeleton key={i} className={`rounded-2xl ${className}`} />)}</>
);

export const PageLoader = ({ label = 'Loading…' }) => (
  <div className="grid min-h-[50vh] place-items-center">
    <div className="flex flex-col items-center gap-3 text-ink-400"><Spinner size={28} className="text-cobalt-500" /><span className="text-sm">{label}</span></div>
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="card mx-auto max-w-md p-8 text-center">
    <h3 className="text-lg font-bold">Couldn't load this page</h3>
    <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{message || 'The server did not respond.'} Make sure the API is running, then try again.</p>
    {onRetry && <button type="button" className="btn-primary mt-5" onClick={onRetry}>Try again</button>}
  </div>
);
