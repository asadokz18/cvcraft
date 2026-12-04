import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl', full: 'max-w-[min(1100px,96vw)]' };

export default function Modal({ open, onClose, title, size = 'md', children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative flex max-h-[92vh] w-full ${SIZES[size]} animate-rise flex-col overflow-hidden rounded-t-2xl bg-white shadow-lift dark:bg-ink-800 sm:rounded-2xl`}>
        {title && (
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4 dark:border-ink-700">
            <h3 className="text-lg font-bold">{title}</h3>
            <button type="button" onClick={onClose} className="btn-ghost -mr-2 p-2" aria-label="Close"><X size={18} /></button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">{children}</div>
        {footer && <div className="border-t border-ink-100 px-5 py-3 dark:border-ink-700">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
