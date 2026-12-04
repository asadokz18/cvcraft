import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Copy, FileText, Loader2, PencilLine, Printer, ScanLine } from 'lucide-react';
import toast from 'react-hot-toast';
import PagedPreview from '../components/templates/PagedPreview';
import { ErrorState, PageLoader } from '../components/common/Feedback';
import ThemeToggle from '../components/layout/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import useCVExport from '../hooks/useCVExport';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useElementWidth from '../hooks/useElementWidth';
import { cvService } from '../services/cvService';
import { normalizeCV } from '../utils/cvSchema';
import { draftStore, pendingDownload, pendingSave } from '../utils/storage';
import { PAGE_W } from '../utils/pageBreaks';

/** Full-size CV preview with download, print, edit and duplicate actions. */
export default function Preview() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { getTemplate, loading: catalogLoading } = useCatalog();
  const exporter = useCVExport();
  const [cv, setCV] = useState(null);
  const [error, setError] = useState(null);
  const [ref, width] = useElementWidth();
  const autoDone = useRef(false);
  useDocumentTitle(cv ? `Preview · ${cv.title}` : 'Preview');

  useEffect(() => {
    if (authLoading) return;
    if (!id) {
      const draft = draftStore.load();
      if (draft) setCV(normalizeCV(draft)); else navigate('/categories', { replace: true });
      return;
    }
    if (!isAuthenticated) { navigate(`/login?redirect=${encodeURIComponent(`/preview/${id}`)}`, { replace: true }); return; }
    cvService.get(id).then((r) => setCV(normalizeCV(r.cv))).catch((e) => setError(e.message));
  }, [id, isAuthenticated, authLoading, navigate]);

  const template = cv && !catalogLoading ? getTemplate(cv.template) : null;

  useEffect(() => {
    if (!cv || !template || !isAuthenticated) return;
    const shouldSave = !id && pendingSave.take();
    const queuedExport = pendingDownload.take();
    if (!shouldSave && !queuedExport) return;
    (async () => {
      let targetId = id;
      if (shouldSave) {
        try {
          const { cv: created } = await cvService.create(cv);
          targetId = created._id;
          draftStore.clear();
          toast.success('Your CV is now saved to your account.');
          navigate(`/preview/${created._id}`, { replace: true });
        } catch (err) {
          toast.error(err.message);
          return;
        }
      }
      if (queuedExport === 'pdf') exporter.downloadPdf(cv, template, targetId);
      else if (queuedExport === 'ats') exporter.downloadAts(cv, template, targetId);
      else if (queuedExport === 'print') exporter.print(cv, template);
    })();
  }, [cv, template, isAuthenticated, id, navigate, exporter]);

  useEffect(() => {
    if (cv && template && params.get('download') === '1' && !autoDone.current) {
      autoDone.current = true;
      exporter.downloadPdf(cv, template, id);
    }
  }, [cv, template, params, exporter, id]);

  const handleExport = (kind) => {
    if (!isAuthenticated && template?.isPremium) {
      draftStore.save(cv);
      pendingSave.set();
      pendingDownload.set(kind);
      toast('Create an account first to download a Premium CV. Your draft is saved.', { icon: '👑' });
      navigate(`/register?redirect=${encodeURIComponent('/preview')}`);
      return;
    }
    if (kind === 'pdf') exporter.downloadPdf(cv, template, id);
    else if (kind === 'ats') exporter.downloadAts(cv, template, id);
    else if (kind === 'print') exporter.print(cv, template);
  };

  const duplicate = async () => {
    try { const { cv: copy } = await cvService.duplicate(id); toast.success('CV duplicated.'); navigate(`/builder/${copy._id}`); } catch (e) { toast.error(e.message); }
  };

  if (error) return <div className="p-10"><ErrorState message={error} /></div>;
  if (!cv || !template) return <PageLoader label="Loading preview…" />;
  const zoom = width ? Math.min(1.1, (width - 32) / PAGE_W) : 0.6;
  const busy = exporter.busy;

  return (
    <div className="min-h-screen bg-ink-100 dark:bg-ink-950">
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur-lg dark:border-ink-800 dark:bg-ink-900/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to={id ? `/builder/${id}` : '/builder'} className="btn-ghost px-2"><ArrowLeft size={18} /><span className="hidden sm:inline">Back to editor</span></Link>
          <h1 className="min-w-0 flex-1 truncate text-sm font-bold sm:text-base">{cv.title}</h1>
          <ThemeToggle />
          <Link to={id ? `/builder/${id}` : '/builder'} className="btn-outline px-3"><PencilLine size={16} /><span className="hidden md:inline">Edit CV</span></Link>
          {id && <button type="button" onClick={duplicate} className="btn-outline px-3"><Copy size={16} /><span className="hidden md:inline">Duplicate</span></button>}
          <button type="button" onClick={() => handleExport('print')} className="btn-outline px-3" disabled={Boolean(busy)}><Printer size={16} /><span className="hidden md:inline">Print</span></button>
          <button type="button" onClick={() => handleExport('ats')} className="btn-outline px-3" disabled={Boolean(busy)}><ScanLine size={16} /><span className="hidden md:inline">ATS PDF</span></button>
          <button type="button" onClick={() => handleExport('pdf')} className="btn-primary" disabled={Boolean(busy)}>{busy === 'pdf' ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}Download PDF</button>
        </div>
      </header>
      <main ref={ref} className="mx-auto max-w-[900px] px-4 py-8">
        <PagedPreview cv={cv} template={template} zoom={zoom} />
        <p className="mt-6 text-center text-xs text-ink-400">Template: {template.name} · A4 · The PDF matches this preview exactly.</p>
      </main>
    </div>
  );
}
