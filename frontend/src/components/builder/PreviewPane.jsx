import { useCallback, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import PagedPreview from '../templates/PagedPreview';
import useElementWidth from '../../hooks/useElementWidth';
import { PAGE_W } from '../../utils/pageBreaks';

/** Live, paginated A4 preview with zoom controls. */
export default function PreviewPane({ cv, template }) {
  const [ref, width] = useElementWidth();
  const [zoom, setZoom] = useState(null); // null = fit to width
  const [pages, setPages] = useState(1);
  const fit = width ? Math.max(0.3, Math.min(1.15, (width - 48) / PAGE_W)) : 0.6;
  const z = zoom ?? fit;
  const onPages = useCallback((n) => setPages(n), []);
  const step = (d) => setZoom(Math.max(0.3, Math.min(1.6, Math.round((z + d) * 10) / 10)));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-ink-100 bg-white/70 px-4 py-2 text-xs font-semibold text-ink-500 backdrop-blur dark:border-ink-800 dark:bg-ink-900/70 dark:text-ink-300">
        <span>Live preview · A4 · {pages} page{pages > 1 ? 's' : ''}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => step(-0.1)} className="btn-ghost p-1.5" aria-label="Zoom out"><Minus size={15} /></button>
          <span className="w-11 text-center tabular-nums">{Math.round(z * 100)}%</span>
          <button type="button" onClick={() => step(0.1)} className="btn-ghost p-1.5" aria-label="Zoom in"><Plus size={15} /></button>
          <button type="button" onClick={() => setZoom(null)} className="btn-ghost p-1.5" aria-label="Fit to width" title="Fit to width"><Maximize2 size={14} /></button>
        </div>
      </div>
      <div ref={ref} className="min-h-0 flex-1 overflow-auto bg-ink-100 px-6 py-6 scrollbar-thin dark:bg-ink-950">
        {template ? <PagedPreview cv={cv} template={template} zoom={z} onPagesChange={onPages} /> : null}
      </div>
    </div>
  );
}
