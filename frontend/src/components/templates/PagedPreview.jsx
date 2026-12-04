import { memo, useLayoutEffect, useRef, useState } from 'react';
import CVRenderer from '../../templates/CVRenderer';
import { PAGE_H, PAGE_W, TOP_PAD, computePageBreaks } from '../../utils/pageBreaks';

const Slice = ({ cv, template, from, top, height, stretch = 1 }) => (
  <div style={{ position: 'absolute', left: 0, top, width: PAGE_W, height: stretch === 1 ? height : 1, overflow: 'hidden', transform: stretch === 1 ? undefined : `scaleY(${stretch})`, transformOrigin: 'top' }}>
    <div style={{ position: 'absolute', left: 0, top: -from, width: PAGE_W }}><CVRenderer cv={cv} template={template} /></div>
  </div>
);

/**
 * Shows the CV split into real A4 pages using exactly the same page-break
 * algorithm as the PDF export, so what you see is what you download.
 */
function PagedPreview({ cv, template, zoom = 1, onPagesChange, gap = 24 }) {
  const measureRef = useRef(null);
  const [layout, setLayout] = useState({ breaks: [0], total: PAGE_H });

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return undefined;
    const run = () => {
      const { breaks, total } = computePageBreaks(el);
      setLayout((prev) => (prev.total === total && prev.breaks.join() === breaks.join() ? prev : { breaks, total }));
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(el);
    document.fonts?.ready.then(run);
    const imgs = el.querySelectorAll('img');
    imgs.forEach((i) => i.addEventListener('load', run));
    return () => { ro.disconnect(); imgs.forEach((i) => i.removeEventListener('load', run)); };
  }, [cv, template]);

  useLayoutEffect(() => { onPagesChange?.(layout.breaks.length); }, [layout.breaks.length, onPagesChange]);

  const { breaks, total } = layout;
  return (
    <div className="flex flex-col items-center" style={{ gap }}>
      <div style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', visibility: 'hidden' }} aria-hidden="true">
        <div style={{ width: PAGE_W }}><CVRenderer ref={measureRef} cv={cv} template={template} /></div>
      </div>
      {breaks.map((start, i) => {
        const offset = i === 0 ? 0 : TOP_PAD;
        const end = i === breaks.length - 1 ? Math.min(total, start + PAGE_H - offset) : breaks[i + 1];
        const h = Math.max(1, end - start);
        const rest = PAGE_H - offset - h;
        return (
          <div key={i} className="relative shrink-0 bg-white shadow-page" style={{ width: PAGE_W * zoom, height: PAGE_H * zoom }}>
            <div style={{ position: 'absolute', inset: 0, width: PAGE_W, height: PAGE_H, overflow: 'hidden', transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
              {offset > 0 && <Slice cv={cv} template={template} from={start} top={0} height={1} stretch={offset} />}
              <Slice cv={cv} template={template} from={start} top={offset} height={h} />
              {rest > 0 && <Slice cv={cv} template={template} from={start + h - 1} top={offset + h} height={1} stretch={rest} />}
            </div>
            {breaks.length > 1 && (
              <span className="absolute -right-2 bottom-2 translate-x-full rounded-md bg-ink/80 px-1.5 py-0.5 text-[10px] font-bold text-white max-sm:hidden">{i + 1}/{breaks.length}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default memo(PagedPreview);
