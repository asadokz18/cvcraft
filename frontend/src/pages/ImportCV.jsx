import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileUp, RotateCcw, Search, Sparkles, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import TemplateCard from '../components/templates/TemplateCard';
import TemplatePreviewModal from '../components/templates/TemplatePreviewModal';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton, Spinner } from '../components/common/Feedback';
import { Toggle } from '../components/common/FormFields';
import { useCatalog } from '../context/CatalogContext';
import { useConfirm } from '../context/ConfirmContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePremium from '../hooks/usePremium';
import useSavedTemplates from '../hooks/useSavedTemplates';
import { importService } from '../services/miscService';
import { normalizeCV } from '../utils/cvSchema';
import { draftStore, importedStore } from '../utils/storage';

const MAX_PDF_MB = 5;

const countSkills = (cv) => ['technical', 'professional', 'soft'].reduce((n, k) => n + (cv?.skills?.[k]?.length || 0), 0);

export default function ImportCV() {
  useDocumentTitle('Upload CV & Change Template');
  const { templates, categories, styles, loading } = useCatalog();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { isLocked, explainLocked } = usePremium();
  const saved = useSavedTemplates();

  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [imported, setImported] = useState(() => {
    const existing = importedStore.load();
    return existing ? normalizeCV(existing) : null;
  });
  const [categorySlug, setCategorySlug] = useState(() => importedStore.load()?.category || '');
  const [style, setStyle] = useState('');
  const [ats, setAts] = useState(false);
  const [search, setSearch] = useState('');
  const [previewing, setPreviewing] = useState(null);

  const activeCategory = categorySlug || imported?.category || categories[0]?.slug || '';

  const handleFile = async (file) => {
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) { toast.error('Please upload a PDF file (.pdf).'); return; }
    if (file.size > MAX_PDF_MB * 1024 * 1024) { toast.error(`PDF must be smaller than ${MAX_PDF_MB} MB.`); return; }

    setBusy(true);
    try {
      const res = await importService.pdf(file);
      const normalized = normalizeCV(res.cv);
      setImported(normalized);
      setCategorySlug(normalized.category || categories[0]?.slug || '');
      importedStore.save(normalized);
      toast.success('CV extracted! Now choose any template below.');
    } catch (err) {
      toast.error(err.message || 'Could not read that PDF.');
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const resetImport = () => {
    importedStore.clear();
    setImported(null);
    setCategorySlug('');
    setPreviewing(null);
  };

  const useTemplate = async (t) => {
    if (!imported) return;
    if (isLocked(t)) { explainLocked(t); return; }
    const existingDraft = draftStore.load();
    if (existingDraft?.personal?.fullName && existingDraft.personal.fullName !== imported.personal?.fullName) {
      const ok = await confirm({
        title: 'Replace current browser draft?',
        message: `You already have a draft (“${existingDraft.personal.fullName}”) saved in this browser. Replace it with your uploaded CV and open the ${t.name} template?`,
        confirmLabel: 'Use uploaded CV',
        cancelLabel: 'Cancel',
      });
      if (!ok) return;
    }
    const nextCV = normalizeCV({ ...imported, category: activeCategory, template: t.slug });
    draftStore.save(nextCV);
    importedStore.clear();
    navigate('/builder?imported=1');
  };

  const list = useMemo(() => templates
    .filter((t) => !style || t.style === style)
    .filter((t) => !ats || t.isAtsFriendly)
    .filter((t) => {
      const q = search.trim().toLowerCase();
      return !q || `${t.name} ${t.description} ${t.style}`.toLowerCase().includes(q);
    }), [templates, style, ats, search]);

  return (
    <div className="container-page py-10 sm:py-14">
      <ol className="mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-400" aria-label="Progress">
        <li className={imported ? 'text-mint' : 'text-cobalt-600 dark:text-cobalt-300'}>1 · Upload CV PDF {imported && '✓'}</li>
        <li>→</li>
        <li className={imported ? 'text-cobalt-600 dark:text-cobalt-300' : ''}>2 · Choose Template</li>
        <li>→</li>
        <li>3 · Edit &amp; Download</li>
      </ol>

      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-5xl">Already have a CV? Switch its template.</h1>
        <p className="mt-3 text-ink-500 dark:text-ink-300">
          Upload your existing CV PDF. We&apos;ll extract your details automatically so you can preview your CV in all {templates.length || 25} templates and edit anything before downloading.
        </p>
      </div>

      {!imported ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
          className={`card mt-8 flex flex-col items-center justify-center border-2 border-dashed p-10 text-center transition sm:p-14 ${dragging ? 'border-cobalt-500 bg-cobalt-50/70 dark:bg-cobalt-500/10' : 'border-ink-200 dark:border-ink-700'}`}
        >
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300">
            {busy ? <Spinner size={28} /> : <FileUp size={30} />}
          </span>
          <h2 className="mt-5 text-xl font-bold">{busy ? 'Reading your CV PDF…' : 'Drop your CV PDF here'}</h2>
          <p className="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-300">
            Works best with text-based PDFs (up to {MAX_PDF_MB} MB). Your details stay private and can be edited in the next step.
          </p>
          <button type="button" className="btn-primary mt-6 px-6 py-3" disabled={busy} onClick={() => fileInput.current?.click()}>
            <Upload size={17} />{busy ? 'Extracting CV…' : 'Choose PDF file'}
          </button>
          <input ref={fileInput} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
        </div>
      ) : (
        <>
          <div className="card mt-8 flex flex-col justify-between gap-4 border-mint/40 bg-mint-soft/30 p-5 dark:bg-ink-800/80 lg:flex-row lg:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={17} />CV extracted — previewing your details across every template below
              </div>
              <p className="text-base font-extrabold">{imported.personal?.fullName || 'Your CV'}{imported.personal?.title ? ` · ${imported.personal.title}` : ''}</p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold text-ink-600 dark:text-ink-300">
                <span className="rounded-md bg-white px-2 py-0.5 dark:bg-ink-900">{imported.experience.length} Experience</span>
                <span className="rounded-md bg-white px-2 py-0.5 dark:bg-ink-900">{imported.education.length} Education</span>
                <span className="rounded-md bg-white px-2 py-0.5 dark:bg-ink-900">{countSkills(imported)} Skills</span>
                <span className="rounded-md bg-white px-2 py-0.5 dark:bg-ink-900">{imported.certifications.length} Certifications</span>
                <span className="rounded-md bg-white px-2 py-0.5 dark:bg-ink-900">{imported.languages.length} Languages</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-xs font-bold text-ink-500 dark:text-ink-300">
                Profession
                <select value={activeCategory} onChange={(e) => setCategorySlug(e.target.value)} className="field py-1.5 text-xs font-semibold" aria-label="Profession">
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <button type="button" className="btn-outline px-3 py-2 text-xs" onClick={resetImport}><RotateCcw size={14} />Upload another PDF</button>
              <button type="button" className="btn-primary px-4 py-2 text-xs" onClick={() => useTemplate(templates.find((t) => t.slug === 'modern-professional') || templates[0])}>
                <Sparkles size={14} />Edit in Builder <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="card mt-6 flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
            <div className="relative w-full lg:w-64">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search templates…" className="field py-2 pl-9" aria-label="Search templates" />
            </div>
            <div className="flex flex-1 gap-1.5 overflow-x-auto scrollbar-thin" aria-label="Filter by design style">
              {['', ...styles].map((st) => (
                <button key={st || 'all'} type="button" onClick={() => setStyle(st)}
                  className={`chip shrink-0 ${style === st ? 'border-cobalt-500 bg-cobalt-500 text-white' : 'border-ink-200 text-ink-600 hover:border-ink-300 dark:border-ink-600 dark:text-ink-200'}`}>{st || 'All styles'}</button>
              ))}
            </div>
            <div className="lg:w-40"><Toggle checked={ats} onChange={setAts} label="ATS-friendly" /></div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {loading ? <CardSkeleton count={8} className="h-[26rem]" /> : list.map((t) => (
              <TemplateCard key={t.slug} template={t} cv={imported} locked={isLocked(t)}
                onPreview={() => setPreviewing(t)} onUse={useTemplate}
                saved={saved.isSaved(t)} onToggleSave={saved.toggle} />
            ))}
          </div>

          {!loading && !list.length && (
            <div className="mt-8"><EmptyState variant="search" title="No templates match these filters" action={<button type="button" className="btn-outline" onClick={() => { setSearch(''); setStyle(''); setAts(false); }}>Reset filters</button>} /></div>
          )}

          <TemplatePreviewModal template={previewing} cv={imported} onClose={() => setPreviewing(null)} onUse={useTemplate} locked={previewing && isLocked(previewing)} />
        </>
      )}
    </div>
  );
}
