import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { cvService } from '../services/cvService';
import { useConfirm } from '../context/ConfirmContext';
import { useCatalog } from '../context/CatalogContext';
import useCVExport from './useCVExport';
import { normalizeCV } from '../utils/cvSchema';

/** Loads the signed-in user's CVs and exposes duplicate / delete / download actions. */
export default function useMyCVs(params) {
  const [cvs, setCVs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const confirm = useConfirm();
  const { getTemplate } = useCatalog();
  const exporter = useCVExport();
  const key = JSON.stringify(params || {});

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await cvService.list(JSON.parse(key)); setCVs(res.cvs.map((c) => ({ ...normalizeCV(c), _id: c._id, updatedAt: c.updatedAt, createdAt: c.createdAt, downloads: c.downloads }))); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [key]);

  useEffect(() => { load(); }, [load]);

  const duplicate = async (cv) => {
    try { const { cv: copy } = await cvService.duplicate(cv._id); toast.success(`“${copy.title}” created.`); load(); } catch (err) { toast.error(err.message); }
  };
  const remove = async (cv) => {
    if (!(await confirm({ title: 'Delete this CV?', message: `“${cv.title}” will be permanently deleted. This cannot be undone.`, confirmLabel: 'Delete CV', danger: true }))) return;
    try { await cvService.remove(cv._id); setCVs((list) => list.filter((c) => c._id !== cv._id)); toast.success('CV deleted.'); } catch (err) { toast.error(err.message); }
  };
  const bump = (cv) => setCVs((list) => list.map((c) => (c._id === cv._id ? { ...c, downloads: (c.downloads || 0) + 1 } : c)));
  const download = async (cv) => { await exporter.downloadPdf(cv, getTemplate(cv.template), cv._id); bump(cv); };
  const downloadAts = async (cv) => { await exporter.downloadAts(cv, getTemplate(cv.template), cv._id); bump(cv); };

  return { cvs, loading, error, reload: load, duplicate, remove, download, downloadAts, busy: exporter.busy };
}
