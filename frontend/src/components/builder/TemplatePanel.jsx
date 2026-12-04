import { useState } from 'react';
import TemplateCard from '../templates/TemplateCard';
import TemplatePreviewModal from '../templates/TemplatePreviewModal';
import { useBuilder } from '../../context/BuilderContext';
import { useCatalog } from '../../context/CatalogContext';
import usePremium from '../../hooks/usePremium';

/** Switch template using the user's own CV as the preview. Content is never lost. */
export default function TemplatePanel() {
  const { cv, category, switchTemplate } = useBuilder();
  const { templates } = useCatalog();
  const { isLocked } = usePremium();
  const [filter, setFilter] = useState('recommended');
  const [preview, setPreview] = useState(null);
  const rec = category?.recommendedTemplates || [];

  const list = templates.filter((t) => {
    if (filter === 'ats') return t.isAtsFriendly;
    if (filter === 'recommended') return rec.includes(t.slug) || t.categories?.includes(cv.category) || t.slug === cv.template;
    return true;
  });
  const use = (t) => { switchTemplate(t); setPreview(null); };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 scrollbar-thin sm:px-5">
      <h2 className="text-xl font-extrabold">Change template</h2>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Previews use your own content. Switching keeps everything you've written.</p>
      <div className="mt-4 flex gap-1.5">
        {[['recommended', 'Recommended'], ['ats', 'ATS-friendly'], ['all', `All (${templates.length})`]].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setFilter(v)} className={`chip ${filter === v ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-ink-200 text-ink-600 dark:border-ink-600 dark:text-ink-200'}`}>{l}</button>
        ))}
      </div>
      {filter === 'ats' && <p className="mt-3 rounded-xl bg-mint-soft p-3 text-xs font-medium text-ink dark:bg-mint/15 dark:text-ink-100">ATS templates use a single column and standard headings, so applicant tracking systems read them reliably. You can also export any CV as an ATS PDF.</p>}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {list.map((t) => (
          <TemplateCard key={t.slug} template={t} cv={cv} compact selected={t.slug === cv.template} locked={isLocked(t)} recommended={rec.includes(t.slug)} onUse={use} onPreview={setPreview} />
        ))}
      </div>
      {!list.length && <p className="mt-6 text-center text-sm text-ink-400">No templates in this group — try “All”.</p>}
      <TemplatePreviewModal template={preview} cv={cv} onClose={() => setPreview(null)} onUse={use} locked={preview && isLocked(preview)} recommended={preview && rec.includes(preview.slug)} />
    </div>
  );
}
