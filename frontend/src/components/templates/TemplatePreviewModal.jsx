import { ArrowRight, Columns2, Lock, Type } from 'lucide-react';
import Modal from '../common/Modal';
import PagedPreview from './PagedPreview';
import TemplateBadges from './TemplateBadges';
import useElementWidth from '../../hooks/useElementWidth';
import { PAGE_W } from '../../utils/pageBreaks';

/** Full-size template preview with details and a "use" action. */
export default function TemplatePreviewModal({ template, cv, onClose, onUse, locked, recommended }) {
  const [ref, width] = useElementWidth();
  const zoom = width ? Math.min(1, (width - 32) / PAGE_W) : 0.6;
  return (
    <Modal open={Boolean(template)} onClose={onClose} size="full" title={template?.name}>
      {template && (
        <div className="grid lg:grid-cols-[1fr_300px]">
          <div ref={ref} className="bg-ink-100 p-4 dark:bg-ink-900"><PagedPreview cv={cv} template={template} zoom={zoom} gap={16} /></div>
          <aside className="space-y-5 border-t border-ink-100 p-5 dark:border-ink-700 lg:border-l lg:border-t-0">
            <TemplateBadges template={template} recommended={recommended} />
            <p className="text-sm text-ink-600 dark:text-ink-300">{template.description}</p>
            <dl className="space-y-2 text-sm">
              <div className="flex items-center gap-2"><Columns2 size={16} className="text-ink-400" /><dt className="text-ink-400">Layout</dt><dd className="ml-auto font-semibold">{template.columns === 2 ? 'Two-column' : 'One-column'}</dd></div>
              <div className="flex items-center gap-2"><Type size={16} className="text-ink-400" /><dt className="text-ink-400">Font</dt><dd className="ml-auto font-semibold">{template.defaults?.fontFamily}</dd></div>
              <div className="flex items-center gap-2"><span className="h-4 w-4 rounded-full ring-2 ring-white dark:ring-ink-800" style={{ background: template.defaults?.primaryColor }} /><dt className="text-ink-400">Accent</dt><dd className="ml-auto font-mono text-xs font-semibold uppercase">{template.defaults?.primaryColor}</dd></div>
            </dl>
            <p className="rounded-xl bg-ink-50 p-3 text-xs text-ink-500 dark:bg-ink-900 dark:text-ink-300">Fonts, colours, spacing, section order and layout can all be customised in the editor. Switching templates never loses your content.</p>
            <button type="button" className="btn-primary w-full" onClick={() => onUse(template)}>{locked ? <><Lock size={16} />Premium template</> : <>Use this template<ArrowRight size={16} /></>}</button>
          </aside>
        </div>
      )}
    </Modal>
  );
}
