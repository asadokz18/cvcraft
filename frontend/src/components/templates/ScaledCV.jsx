import CVRenderer from '../../templates/CVRenderer';
import useElementWidth from '../../hooks/useElementWidth';
import { PAGE_H, PAGE_W } from '../../utils/pageBreaks';

/** Fits an A4 CV to its container width. Shows only the first page (for thumbnails and cards). */
export default function ScaledCV({ cv, template, className = '' }) {
  const [ref, width] = useElementWidth();
  const scale = width ? width / PAGE_W : 0;
  return (
    <div ref={ref} className={`relative w-full overflow-hidden bg-white ${className}`} style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }} aria-hidden="true">
      {scale > 0 && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: PAGE_W, transform: `scale(${scale})`, transformOrigin: 'top left', pointerEvents: 'none', userSelect: 'none' }}>
          <CVRenderer cv={cv} template={template} />
        </div>
      )}
    </div>
  );
}
