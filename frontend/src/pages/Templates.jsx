import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FileUp, Search, SlidersHorizontal } from 'lucide-react';
import TemplateCard from '../components/templates/TemplateCard';
import TemplatePreviewModal from '../components/templates/TemplatePreviewModal';
import EmptyState from '../components/common/EmptyState';
import CategoryIcon from '../components/common/CategoryIcon';
import { CardSkeleton, ErrorState } from '../components/common/Feedback';
import { Toggle } from '../components/common/FormFields';
import { useCatalog } from '../context/CatalogContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePremium from '../hooks/usePremium';
import useSavedTemplates from '../hooks/useSavedTemplates';
import { buildSampleCV } from '../utils/sampleCV';

export default function Templates() {
  useDocumentTitle('CV Templates');
  const { templates, categories, styles, settings, loading, error, reload, getCategory } = useCatalog();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { isLocked, explainLocked } = usePremium();
  const saved = useSavedTemplates();
  const [search, setSearch] = useState('');

  const categorySlug = params.get('category') || '';
  const style = params.get('style') || '';
  const ats = params.get('ats') === 'true';
  const price = params.get('price') || '';
  const category = getCategory(categorySlug);
  const previewSlug = params.get('preview');
  const previewing = templates.find((t) => t.slug === previewSlug);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const sample = useMemo(() => buildSampleCV(category), [category]);
  const recommended = category?.recommendedTemplates || [];

  const list = useMemo(() => templates
    .filter((t) => !categorySlug || !t.categories?.length || t.categories.includes(categorySlug))
    .filter((t) => !style || t.style === style)
    .filter((t) => !ats || t.isAtsFriendly)
    .filter((t) => !price || (price === 'premium' ? t.isPremium : !t.isPremium))
    .filter((t) => { const q = search.trim().toLowerCase(); return !q || `${t.name} ${t.description} ${t.style}`.toLowerCase().includes(q); })
    .sort((a, b) => Number(recommended.includes(b.slug)) - Number(recommended.includes(a.slug))),
  [templates, categorySlug, style, ats, price, search, recommended]);

  const use = (t) => {
    if (isLocked(t)) { explainLocked(t); return; }
    navigate(categorySlug ? `/builder?category=${categorySlug}&template=${t.slug}` : `/categories?template=${t.slug}`);
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <ol className="mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-400" aria-label="Progress">
        <li className={category ? 'text-mint' : ''}>1 · Profession {category && '✓'}</li><li>→</li><li className="text-cobalt-600 dark:text-cobalt-300">2 · Template</li><li>→</li><li>3 · Build</li>
      </ol>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          {category ? (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-ink-100 bg-white py-1 pl-1 pr-3 text-sm font-semibold dark:border-ink-700 dark:bg-ink-800">
              <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: category.color }}><CategoryIcon name={category.icon} size={14} /></span>{category.name}
            </div>
          ) : null}
          <h1 className="text-3xl font-extrabold sm:text-5xl">Choose your template</h1>
          <p className="mt-3 text-ink-500 dark:text-ink-300">{category ? `Templates that suit a ${category.name} CV, with our recommendations first.` : 'Previews show real CVs. You can switch templates at any time without losing your content.'}</p>
        </div>
        <div className="relative w-full lg:w-72">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search templates…" className="field pl-10" aria-label="Search templates" />
        </div>
      </div>

      <div className="card mt-6 flex flex-col justify-between gap-3 border-cobalt-200/70 bg-cobalt-50/50 p-4 dark:border-cobalt-500/20 dark:bg-cobalt-500/5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cobalt-500 text-white"><FileUp size={18} /></span>
          <div>
            <p className="text-sm font-bold">Already have a CV PDF?</p>
            <p className="text-xs text-ink-500 dark:text-ink-300">Upload your existing CV to preview your own details in any template and switch designs.</p>
          </div>
        </div>
        <Link to="/import" className="btn-primary shrink-0 px-4 py-2 text-xs">Upload CV PDF</Link>
      </div>

      <div className="card mt-6 flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2 text-sm font-bold text-ink-500"><SlidersHorizontal size={16} />Filters</div>
        <select value={categorySlug} onChange={(e) => setParam('category', e.target.value)} className="field py-2 lg:w-56" aria-label="Filter by profession">
          <option value="">All professions</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <div className="flex flex-1 gap-1.5 overflow-x-auto scrollbar-thin" aria-label="Filter by design style">
          {['', ...styles].map((st) => (
            <button key={st || 'all'} type="button" onClick={() => setParam('style', st)}
              className={`chip shrink-0 ${style === st ? 'border-cobalt-500 bg-cobalt-500 text-white' : 'border-ink-200 text-ink-600 hover:border-ink-300 dark:border-ink-600 dark:text-ink-200'}`}>{st || 'All styles'}</button>
          ))}
        </div>
        {settings.monetizationEnabled && (
          <select value={price} onChange={(e) => setParam('price', e.target.value)} className="field py-2 lg:w-36" aria-label="Free or premium">
            <option value="">Free & Premium</option><option value="free">Free</option><option value="premium">Premium</option>
          </select>
        )}
        <div className="lg:w-40"><Toggle checked={ats} onChange={(v) => setParam('ats', v ? 'true' : '')} label="ATS-friendly" /></div>
      </div>

      {error ? <div className="mt-10"><ErrorState message={error} onRetry={reload} /></div> : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading ? <CardSkeleton count={8} className="h-[26rem]" /> : list.map((t) => (
            <TemplateCard key={t.slug} template={t} cv={sample} recommended={recommended.includes(t.slug)} locked={isLocked(t)}
              onPreview={() => setParam('preview', t.slug)} onUse={use}
              saved={saved.isSaved(t)} onToggleSave={saved.toggle} />
          ))}
        </div>
      )}
      {!loading && !error && !list.length && (
        <div className="mt-8"><EmptyState variant="search" title="No templates match these filters" action={<button type="button" className="btn-outline" onClick={() => { setSearch(''); setParams(categorySlug ? { category: categorySlug } : {}); }}>Reset filters</button>} /></div>
      )}

      <TemplatePreviewModal template={previewing} cv={sample} onClose={() => setParam('preview', '')} onUse={use} locked={previewing && isLocked(previewing)} recommended={previewing && recommended.includes(previewing.slug)} />
    </div>
  );
}
