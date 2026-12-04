import { Eye, Heart, Lock } from 'lucide-react';
import ScaledCV from './ScaledCV';
import LazyMount from './LazyMount';
import TemplateBadges from './TemplateBadges';
import { Skeleton } from '../common/Feedback';

/** Template card with a real rendered preview. */
export default function TemplateCard({ template, cv, onPreview, onUse, saved, onToggleSave, recommended, locked, selected, compact = false }) {
  return (
    <article className={`group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift ${selected ? 'ring-2 ring-cobalt-500' : ''}`}>
      <div className="relative border-b border-ink-100 bg-ink-50 p-3 dark:border-ink-700 dark:bg-ink-900">
        <LazyMount placeholder={<Skeleton className="aspect-[794/1123] w-full" />}>
          <ScaledCV cv={cv} template={template} className="rounded-md shadow-card ring-1 ring-ink-900/5" />
        </LazyMount>
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-ink-950/0 opacity-0 transition group-hover:bg-ink-950/40 group-hover:opacity-100 group-focus-within:bg-ink-950/40 group-focus-within:opacity-100">
          {onPreview && <button type="button" className="btn-outline" onClick={() => onPreview(template)}><Eye size={16} />Preview</button>}
          <button type="button" className="btn-primary" onClick={() => onUse(template)}>{locked && <Lock size={15} />}Use</button>
        </div>
        {onToggleSave && (
          <button type="button" onClick={() => onToggleSave(template)} aria-label={saved ? 'Remove from saved templates' : 'Save template'}
            className={`absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow-card transition hover:scale-110 dark:bg-ink-800 ${saved ? 'text-red-500' : 'text-ink-400'}`}>
            <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${compact ? 'p-3' : 'p-4'}`}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-bold ${compact ? 'text-sm' : 'text-base'}`}>{template.name}</h3>
          {!compact && <span className="shrink-0 text-xs font-semibold text-ink-400">{template.style}</span>}
        </div>
        {!compact && <p className="mt-1 line-clamp-2 text-sm text-ink-500 dark:text-ink-300">{template.description}</p>}
        <div className={compact ? 'mt-2' : 'mt-3'}><TemplateBadges template={template} recommended={recommended} /></div>
      </div>
    </article>
  );
}
