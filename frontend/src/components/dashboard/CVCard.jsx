import { Link, useNavigate } from 'react-router-dom';
import { Copy, Download, Eye, MoreHorizontal, PencilLine, ScanLine, Trash2 } from 'lucide-react';
import ScaledCV from '../templates/ScaledCV';
import LazyMount from '../templates/LazyMount';
import Dropdown from '../common/Dropdown';
import { Skeleton } from '../common/Feedback';
import { useCatalog } from '../../context/CatalogContext';
import { completionPercent } from '../../utils/completion';
import { timeAgo } from '../../utils/format';

/** Saved CV card with a live thumbnail and all management actions. */
export default function CVCard({ cv, onDuplicate, onDelete, onDownload, onDownloadAts, busy }) {
  const { getTemplate, getCategory } = useCatalog();
  const navigate = useNavigate();
  const template = getTemplate(cv.template);
  const category = getCategory(cv.category);
  const pct = completionPercent(cv);
  return (
    <article className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
      <div className="relative bg-ink-50 p-3 dark:bg-ink-900">
        <LazyMount placeholder={<Skeleton className="aspect-[794/1123] w-full" />}>
          {template && <ScaledCV cv={cv} template={template} className="rounded-md shadow-card ring-1 ring-ink-900/5" />}
        </LazyMount>
        <Link to={`/builder/${cv._id}`} className="absolute inset-0 flex items-center justify-center bg-ink-950/0 opacity-0 transition group-hover:bg-ink-950/35 group-hover:opacity-100" aria-label={`Edit ${cv.title}`}>
          <span className="btn-primary"><PencilLine size={16} />Edit CV</span>
        </Link>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-bold">{cv.title || 'Untitled CV'}</h3>
            <p className="truncate text-xs text-ink-400">{category?.name || 'No profession'} · {template?.name}</p>
          </div>
          <Dropdown
            trigger={({ toggle, open }) => <button type="button" onClick={toggle} className="btn-ghost -mr-2 p-1.5" aria-label="CV actions" aria-expanded={open}><MoreHorizontal size={18} /></button>}
            items={[
              { label: 'Edit', icon: PencilLine, onClick: () => navigate(`/builder/${cv._id}`) },
              { label: 'Preview full CV', icon: Eye, onClick: () => navigate(`/preview/${cv._id}`) },
              { label: 'Download PDF', icon: Download, onClick: () => onDownload(cv), disabled: Boolean(busy) },
              { label: 'ATS-friendly PDF', icon: ScanLine, onClick: () => onDownloadAts(cv), disabled: Boolean(busy) },
              { label: 'Duplicate', icon: Copy, onClick: () => onDuplicate(cv) },
              { label: 'Delete', icon: Trash2, onClick: () => onDelete(cv), danger: true },
            ]}
          />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-700"><div className={`h-full rounded-full ${pct >= 80 ? 'bg-mint' : pct >= 40 ? 'bg-marker-deep' : 'bg-cobalt-500'}`} style={{ width: `${pct}%` }} /></div>
          <span className="text-xs font-bold tabular-nums">{pct}%</span>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-400">
          <span>Edited {timeAgo(cv.updatedAt)}</span>
          <span className="flex items-center gap-1"><Download size={12} />{cv.downloads || 0}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link to={`/builder/${cv._id}`} className="btn-outline py-2 text-xs"><PencilLine size={14} />Edit</Link>
          <button type="button" onClick={() => onDownload(cv)} className="btn-dark py-2 text-xs" disabled={Boolean(busy)}><Download size={14} />Download</button>
        </div>
      </div>
    </article>
  );
}
