import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Pagination, Table } from '../../components/admin/AdminUI';
import { Spinner } from '../../components/common/Feedback';
import { adminService } from '../../services/adminService';
import { useCatalog } from '../../context/CatalogContext';
import { useConfirm } from '../../context/ConfirmContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { timeAgo } from '../../utils/format';

export default function AdminCVs() {
  useDocumentTitle('All CVs');
  const { categories, templates, getCategory, getTemplate } = useCatalog();
  const confirm = useConfirm();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ search: '', category: '', template: '', page: 1 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { const t = setTimeout(() => setFilters((f) => ({ ...f, search, page: 1 })), 350); return () => clearTimeout(t); }, [search]);
  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await adminService.cvs(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)))); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [filters]);
  useEffect(() => { load(); }, [load]);

  const remove = async (cv) => {
    if (!(await confirm({ title: 'Delete this CV?', message: `“${cv.title}” by ${cv.user?.name || 'unknown'} will be permanently deleted.`, confirmLabel: 'Delete', danger: true }))) return;
    try { await adminService.deleteCV(cv._id); toast.success('CV deleted.'); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="CVs" text="Every CV saved on the platform." />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search CV title…" className="field pl-10" aria-label="Search CVs" /></div>
        <select className="field lg:w-56" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))} aria-label="Category"><option value="">All categories</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select className="field lg:w-56" value={filters.template} onChange={(e) => setFilters((f) => ({ ...f, template: e.target.value, page: 1 }))} aria-label="Template"><option value="">All templates</option>{templates.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select>
      </div>
      <Table head={['CV', 'Owner', 'Category', 'Template', 'Downloads', 'Updated', '']} empty={!loading && !data?.cvs.length && <p className="p-8 text-center text-sm text-ink-400">No CVs found.</p>}>
        {loading && !data ? <tr><td colSpan={7} className="p-8 text-center"><Spinner className="mx-auto" /></td></tr> : data?.cvs.map((cv) => (
          <tr key={cv._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-900/40">
            <td className="px-4 py-3"><p className="font-bold">{cv.title}</p><p className="text-xs text-ink-400">{cv.personal?.fullName || '—'}</p></td>
            <td className="px-4 py-3"><p className="font-medium">{cv.user?.name || 'Deleted user'}</p><p className="text-xs text-ink-400">{cv.user?.email}</p></td>
            <td className="px-4 py-3">{getCategory(cv.category)?.name || cv.category}</td>
            <td className="px-4 py-3">{getTemplate(cv.template)?.name || cv.template}</td>
            <td className="px-4 py-3 font-bold tabular-nums">{cv.downloads}</td>
            <td className="px-4 py-3 text-xs text-ink-400">{timeAgo(cv.updatedAt)}</td>
            <td className="px-4 py-3 text-right"><button type="button" onClick={() => remove(cv)} className="btn-ghost p-2 hover:text-red-600" aria-label={`Delete ${cv.title}`}><Trash2 size={16} /></button></td>
          </tr>
        ))}
      </Table>
      {data && <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setFilters((f) => ({ ...f, page }))} />}
    </div>
  );
}
