import { useCallback, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { cvService } from '../services/cvService';

/** Download (design PDF / ATS PDF) and print actions with loading + toasts + download tracking. */
export default function useCVExport() {
  const [busy, setBusy] = useState(null); // 'pdf' | 'ats' | 'print' | null

  const run = useCallback(async (kind, cv, template, cvId) => {
    if (!template) { toast.error('Template is still loading. Try again in a moment.'); return; }
    setBusy(kind);
    const id = toast.loading(kind === 'print' ? 'Preparing print view…' : 'Generating your PDF…');
    try {
      const pdf = await import('../utils/pdf'); // lazy – keeps jsPDF/html2canvas out of the main bundle
      if (kind === 'pdf') await pdf.downloadDesignPdf({ cv, template });
      if (kind === 'ats') pdf.downloadAtsPdf({ cv, template });
      if (kind === 'print') await pdf.printCV({ cv, template });
      if (kind !== 'print') { cvService.trackDownload(cvId); toast.success('PDF downloaded.', { id }); } else toast.dismiss(id);
    } catch (err) {
      console.error(err);
      toast.error(`Could not ${kind === 'print' ? 'print' : 'create the PDF'}: ${err.message}`, { id });
    } finally {
      setBusy(null);
    }
  }, []);

  return useMemo(() => ({
    busy,
    downloadPdf: (cv, template, cvId) => run('pdf', cv, template, cvId),
    downloadAts: (cv, template, cvId) => run('ats', cv, template, cvId),
    print: (cv, template) => run('print', cv, template),
  }), [busy, run]);
}
