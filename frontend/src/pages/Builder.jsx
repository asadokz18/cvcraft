import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Eye, LayoutTemplate, Palette, PencilLine } from 'lucide-react';
import toast from 'react-hot-toast';
import BuilderHeader from '../components/builder/BuilderHeader';
import ContentPanel from '../components/builder/ContentPanel';
import DesignPanel from '../components/builder/DesignPanel';
import TemplatePanel from '../components/builder/TemplatePanel';
import PreviewPane from '../components/builder/PreviewPane';
import { ErrorState, PageLoader } from '../components/common/Feedback';
import { BuilderProvider } from '../context/BuilderContext';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useConfirm } from '../context/ConfirmContext';
import useCVExport from '../hooks/useCVExport';
import useDocumentTitle from '../hooks/useDocumentTitle';
import usePremium from '../hooks/usePremium';
import { cvService } from '../services/cvService';
import { TEMPLATE_STYLE_KEYS, createEmptyCV, normalizeCV } from '../utils/cvSchema';
import { completionPercent } from '../utils/completion';
import { draftStore, pendingDownload, pendingSave } from '../utils/storage';
import { setPath } from '../utils/objectPath';

const hasContent = (cv) => Boolean(cv && (cv.personal?.fullName || cv.experience?.length || cv.education?.length || cv.summary?.professionalSummary));
const TABS = [
  { key: 'content', label: 'Content', icon: PencilLine },
  { key: 'design', label: 'Design', icon: Palette },
  { key: 'templates', label: 'Templates', icon: LayoutTemplate },
];

export default function Builder() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { getCategory, getTemplate, templates, settings, loading: catalogLoading, error: catalogError, reload } = useCatalog();
  const confirm = useConfirm();
  const { isLocked, explainLocked } = usePremium();
  const exporter = useCVExport();

  const [cv, setCV] = useState(null);
  const [status, setStatus] = useState('idle');
  const [lastSaved, setLastSaved] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [tab, setTab] = useState('content');
  const [step, setStep] = useState('personal');
  const [mobileView, setMobileView] = useState('edit');

  const cvRef = useRef(null);
  const cvIdRef = useRef(id || null);
  const revision = useRef(0);
  const savedRevision = useRef(0);
  const saving = useRef(false);
  const again = useRef(false);
  cvRef.current = cv;

  const template = cv ? getTemplate(cv.template) : null;
  const category = cv ? getCategory(cv.category) : null;

  useDocumentTitle(cv ? `Editing ${cv.title || 'CV'}` : 'CV Builder');

  const qCat = params.get('category');
  const qTpl = params.get('template');
  const qImported = params.get('imported') === '1';

  // ── Load: saved CV, new CV from ?category&template, or guest draft ──────────
  useEffect(() => {
    if (authLoading || catalogLoading || !templates.length) return undefined;
    if (id && id === cvIdRef.current && cvRef.current) return undefined; // just created – already in memory
    if (!id && !qCat && cvRef.current) return undefined; // already initialized from query params
    let cancelled = false;
    const loadInto = (data, st) => { if (cancelled) return; revision.current = 0; savedRevision.current = 0; setCV(normalizeCV(data)); setStatus(st); };

    (async () => {
      if (id) {
        if (!isAuthenticated) { navigate(`/login?redirect=${encodeURIComponent(`/builder/${id}`)}`, { replace: true }); return; }
        try {
          const { cv: data } = await cvService.get(id);
          cvIdRef.current = data._id;
          loadInto(data, 'saved');
          setLastSaved(new Date(data.updatedAt));
        } catch (err) { if (!cancelled) setLoadError(err.message); }
        return;
      }
      cvIdRef.current = null;
      const draft = draftStore.load();
      if (qCat) {
        const category = getCategory(qCat);
        if (!category) { toast.error('Unknown profession – please choose again.'); navigate('/categories', { replace: true }); return; }
        let tplSlug = qTpl || category.recommendedTemplates?.[0] || templates[0].slug;
        const tpl = templates.find((t) => t.slug === tplSlug);
        if (!tpl || isLocked(tpl)) { if (tpl) explainLocked(tpl); tplSlug = templates.find((t) => !isLocked(t))?.slug || templates[0].slug; }
        let data = createEmptyCV({ category: qCat, template: tplSlug, categoryData: category });
        if (hasContent(draft)) {
          const keep = await confirm({ title: 'Continue your unsaved draft?', message: `You have a draft (“${draft.personal?.fullName || draft.title}”) saved in this browser. Continue it with the ${category.name} profession and the selected template, or start a brand-new CV?`, confirmLabel: 'Continue draft', cancelLabel: 'Start fresh' });
          if (cancelled) return;
          if (keep) data = { ...draft, category: qCat, template: tplSlug };
        }
        loadInto(data, isAuthenticated ? 'unsaved' : 'idle');
        if (!isAuthenticated) draftStore.save(data);
        return;
      }
      if (draft) {
        loadInto(draft, isAuthenticated ? 'unsaved' : 'local');
        if (qImported && isAuthenticated) revision.current = 1;
        return;
      }
      navigate('/categories', { replace: true });
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, qCat, qTpl, authLoading, catalogLoading, templates.length]);

  useEffect(() => {
    if (!id && (qCat || qImported) && cv) navigate('/builder', { replace: true });
  }, [id, qCat, qImported, cv, navigate]);

  // ── Persistence ─────────────────────────────────────────────────────────────
  const persist = useCallback(async ({ manual = false } = {}) => {
    const current = cvRef.current;
    if (!current) return false;
    const rev = revision.current;
    if (!isAuthenticated) {
      draftStore.save(current);
      savedRevision.current = rev;
      setStatus('local');
      return true;
    }
    if (saving.current) { again.current = true; return false; }
    saving.current = true;
    setStatus('saving');
    try {
      if (cvIdRef.current) {
        await cvService.update(cvIdRef.current, current);
      } else {
        const { cv: created } = await cvService.create(current);
        cvIdRef.current = created._id;
        draftStore.clear();
        navigate(`/builder/${created._id}`, { replace: true });
        if (!manual) toast.success('CV saved to your account.');
      }
      savedRevision.current = rev;
      setStatus(revision.current === rev ? 'saved' : 'dirty');
      setLastSaved(new Date());
      return true;
    } catch (err) {
      draftStore.save(current);
      setStatus('error');
      toast.error(err.message);
      return false;
    } finally {
      saving.current = false;
      if (again.current) { again.current = false; setTimeout(() => persist(), 0); }
    }
  }, [isAuthenticated, navigate]);

  // Autosave after edits (debounced)
  useEffect(() => {
    if (!cv || revision.current === savedRevision.current) return undefined;
    setStatus((s) => (s === 'saving' ? s : 'dirty'));
    const t = setTimeout(() => persist(), isAuthenticated ? 1500 : 600);
    return () => clearTimeout(t);
  }, [cv, isAuthenticated, persist]);

  // Finish saving a guest draft (and any queued premium download) after the user signs up / logs in
  useEffect(() => {
    if (!cv || !template || !isAuthenticated) return;
    const shouldSave = !cvIdRef.current && pendingSave.take();
    const queuedExport = pendingDownload.take();
    if (!shouldSave && !queuedExport) return;
    (async () => {
      if (shouldSave) {
        const ok = await persist({ manual: true });
        if (!ok) return;
        toast.success('Your draft is now saved to your account.');
      }
      if (queuedExport === 'pdf') exporter.downloadPdf(cv, template, cvIdRef.current);
      else if (queuedExport === 'ats') exporter.downloadAts(cv, template, cvIdRef.current);
      else if (queuedExport === 'print') exporter.print(cv, template);
    })();
  }, [cv, template, isAuthenticated, persist, exporter]);

  // Warn before leaving with unsaved server changes
  useEffect(() => {
    const onUnload = (e) => { if (isAuthenticated && revision.current !== savedRevision.current) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [isAuthenticated]);

  // ── Editing API shared through context ─────────────────────────────────────
  const update = useCallback((path, value) => { revision.current += 1; setCV((prev) => setPath(prev, path, value)); }, []);
  const replace = useCallback((fn) => { revision.current += 1; setCV((prev) => fn(prev)); }, []);

  const switchTemplate = useCallback((t) => {
    if (isLocked(t)) { explainLocked(t); return; }
    replace((prev) => ({ ...prev, template: t.slug, customization: { ...prev.customization, ...Object.fromEntries(TEMPLATE_STYLE_KEYS.map((k) => [k, null])) } }));
    toast.success(`Template changed to ${t.name}`);
  }, [replace, isLocked, explainLocked]);

  const ctx = useMemo(() => ({ cv, update, replace, template, category, switchTemplate }), [cv, update, replace, template, category, switchTemplate]);

  // ── Actions ─────────────────────────────────────────────────────────────────
  const onSave = async () => {
    if (!isAuthenticated) {
      draftStore.save(cv);
      pendingSave.set();
      toast('Create a free account to save your CV permanently. Your draft is kept.', { icon: '💾' });
      navigate(`/register?redirect=${encodeURIComponent('/builder')}`);
      return;
    }
    if (await persist({ manual: true })) toast.success('CV saved.');
  };
  const onPreview = async () => {
    if (isAuthenticated) { const ok = await persist({ manual: true }); if (ok) navigate(`/preview/${cvIdRef.current}`); return; }
    draftStore.save(cv);
    navigate('/preview');
  };
  const handleExport = (kind) => {
    if (!isAuthenticated && template?.isPremium) {
      draftStore.save(cv);
      pendingSave.set();
      pendingDownload.set(kind);
      toast('Create an account first to download a Premium CV. Your draft is saved.', { icon: '👑' });
      navigate(`/register?redirect=${encodeURIComponent('/builder')}`);
      return;
    }
    if (kind === 'pdf') exporter.downloadPdf(cv, template, cvIdRef.current);
    else if (kind === 'ats') exporter.downloadAts(cv, template, cvIdRef.current);
    else if (kind === 'print') exporter.print(cv, template);
  };

  const onDuplicate = async () => {
    if (!cvIdRef.current) return;
    await persist({ manual: true });
    try {
      const { cv: copy } = await cvService.duplicate(cvIdRef.current);
      toast.success('CV duplicated – you are now editing the copy.');
      navigate(`/builder/${copy._id}`);
    } catch (err) { toast.error(err.message); }
  };

  useEffect(() => {
    const finish = () => { setMobileView('preview'); toast.success('Looking good! Download your CV or keep refining the design.'); };
    document.addEventListener('cvcraft:finish', finish);
    return () => document.removeEventListener('cvcraft:finish', finish);
  }, []);

  if (catalogError) return <div className="p-10"><ErrorState message={catalogError} onRetry={reload} /></div>;
  if (loadError) return <div className="p-10"><ErrorState message={loadError} /><p className="mt-4 text-center"><Link className="font-bold text-cobalt-600" to="/dashboard/cvs">Back to my CVs</Link></p></div>;
  if (!settings.allowGuestBuilder && !isAuthenticated && !authLoading) {
    return <div className="grid min-h-screen place-items-center p-6"><div className="card max-w-md p-8 text-center"><h1 className="text-2xl font-extrabold">Sign in to build your CV</h1><p className="mt-2 text-sm text-ink-500">Guest editing is currently disabled.</p><Link to="/login?redirect=/categories" className="btn-primary mt-6">Log in</Link></div></div>;
  }
  if (!cv || !template) return <PageLoader label="Opening the CV builder…" />;

  return (
    <BuilderProvider value={ctx}>
      <div className="flex h-[100dvh] flex-col bg-ink-50 dark:bg-ink-950">
        <BuilderHeader
          title={cv.title} onTitle={(v) => update('title', v)} status={status} lastSaved={lastSaved} completion={completionPercent(cv)} busy={exporter.busy}
          isAuthenticated={isAuthenticated} canDuplicate={Boolean(cvIdRef.current)}
          onSave={onSave} onPreview={onPreview} onDuplicate={onDuplicate} onDashboard={() => navigate('/dashboard')}
          onDownload={() => handleExport('pdf')} onDownloadAts={() => handleExport('ats')} onPrint={() => handleExport('print')}
          onChangeTemplate={() => { setTab('templates'); setMobileView('edit'); }}
        />
        <div className="flex min-h-0 flex-1">
          <section className={`flex min-h-0 w-full shrink-0 flex-col border-r border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900 lg:w-[480px] xl:w-[540px] ${mobileView === 'preview' ? 'max-lg:hidden' : ''}`}>
            <div className="grid grid-cols-3 gap-1 border-b border-ink-100 p-2 dark:border-ink-800" role="tablist" aria-label="Editor panels">
              {TABS.map((t) => (
                <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-bold transition ${tab === t.key ? 'bg-cobalt-50 text-cobalt-700 dark:bg-cobalt-500/15 dark:text-cobalt-200' : 'text-ink-500 hover:bg-ink-50 dark:text-ink-300 dark:hover:bg-ink-800'}`}>
                  <t.icon size={16} />{t.label}
                </button>
              ))}
            </div>
            {tab === 'content' && <ContentPanel step={step} setStep={setStep} />}
            {tab === 'design' && <DesignPanel />}
            {tab === 'templates' && <TemplatePanel />}
          </section>
          <section className={`flex min-w-0 flex-1 flex-col ${mobileView === 'edit' ? 'max-lg:hidden' : ''}`}>
            <PreviewPane cv={cv} template={template} />
          </section>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-1 border-t border-ink-100 bg-white p-2 dark:border-ink-800 dark:bg-ink-900 lg:hidden">
          <button type="button" onClick={() => setMobileView('edit')} className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold ${mobileView === 'edit' ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'text-ink-500'}`}><PencilLine size={16} />Edit</button>
          <button type="button" onClick={() => setMobileView('preview')} className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold ${mobileView === 'preview' ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'text-ink-500'}`}><Eye size={16} />Preview</button>
        </div>
      </div>
    </BuilderProvider>
  );
}
