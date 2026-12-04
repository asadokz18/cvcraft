import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Pagination, Table } from '../../components/admin/AdminUI';
import { Avatar } from '../../components/layout/UserMenu';
import Badge from '../../components/common/Badge';
import { Spinner } from '../../components/common/Feedback';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { timeAgo } from '../../utils/format';

export default function AdminUsers() {
  useDocumentTitle('Manage users');
  const { user: me } = useAuth();
  const confirm = useConfirm();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ search: '', role: '', plan: '', page: 1 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { const t = setTimeout(() => setFilters((f) => ({ ...f, search, page: 1 })), 350); return () => clearTimeout(t); }, [search]);
  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await adminService.users(Object.fromEntries(Object.entries(filters).filter(([, v]) => v)))); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  }, [filters]);
  useEffect(() => { load(); }, [load]);

  const patch = async (u, body, msg) => {
    try { const r = await adminService.updateUser(u._id, body); setData((d) => ({ ...d, users: d.users.map((x) => (x._id === u._id ? { ...x, ...r.user } : x)) })); toast.success(msg || 'User updated.'); } catch (e) { toast.error(e.message); }
  };
  const remove = async (u) => {
    if (!(await confirm({ title: `Delete ${u.name}?`, message: `This permanently deletes the account and its ${u.cvCount} CV(s).`, confirmLabel: 'Delete user', danger: true }))) return;
    try { await adminService.deleteUser(u._id); toast.success('User deleted.'); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Users" text="Manage roles, plans and account status." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" className="field pl-10" aria-label="Search users" /></div>
        <select className="field sm:w-40" value={filters.role} onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value, page: 1 }))} aria-label="Role"><option value="">All roles</option><option value="user">Users</option><option value="admin">Admins</option></select>
        <select className="field sm:w-40" value={filters.plan} onChange={(e) => setFilters((f) => ({ ...f, plan: e.target.value, page: 1 }))} aria-label="Plan"><option value="">All plans</option><option value="free">Free</option><option value="premium">Premium</option></select>
      </div>
      <Table head={['User', 'Role', 'Plan', 'Status', 'CVs', 'Joined', '']} empty={!loading && !data?.users.length && <p className="p-8 text-center text-sm text-ink-400">No users found.</p>}>
        {loading && !data ? <tr><td colSpan={7} className="p-8 text-center"><Spinner className="mx-auto" /></td></tr> : data?.users.map((u) => {
          const self = u._id === me._id;
          return (
            <tr key={u._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-900/40">
              <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar user={u} size={34} /><div className="min-w-0"><p className="truncate font-bold">{u.name}{self && <span className="ml-1 text-xs text-ink-400">(you)</span>}</p><p className="truncate text-xs text-ink-400">{u.email}</p></div></div></td>
              <td className="px-4 py-3"><select value={u.role} disabled={self} onChange={(e) => patch(u, { role: e.target.value }, 'Role updated.')} className="rounded-lg border border-ink-200 bg-transparent px-2 py-1 text-xs font-semibold dark:border-ink-600" aria-label="Role"><option value="user">User</option><option value="admin">Admin</option></select></td>
              <td className="px-4 py-3"><select value={u.plan} onChange={(e) => patch(u, { plan: e.target.value }, 'Plan updated.')} className="rounded-lg border border-ink-200 bg-transparent px-2 py-1 text-xs font-semibold dark:border-ink-600" aria-label="Plan"><option value="free">Free</option><option value="premium">Premium</option></select></td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  <button type="button" disabled={self} onClick={() => patch(u, { isActive: !u.isActive }, u.isActive ? 'User suspended.' : 'User re-activated.')} title="Toggle active">{u.isActive ? <Badge tone="free">Active</Badge> : <Badge tone="danger">Suspended</Badge>}</button>
                  {u.isVerified ? <Badge tone="info">Verified</Badge> : <button type="button" onClick={() => patch(u, { isVerified: true }, 'Marked as verified.')} title="Mark as verified"><Badge>Unverified</Badge></button>}
                </div>
              </td>
              <td className="px-4 py-3 font-bold tabular-nums">{u.cvCount}</td>
              <td className="px-4 py-3 text-xs text-ink-400">{timeAgo(u.createdAt)}</td>
              <td className="px-4 py-3 text-right"><button type="button" disabled={self} onClick={() => remove(u)} className="btn-ghost p-2 hover:text-red-600" aria-label={`Delete ${u.name}`}><Trash2 size={16} /></button></td>
            </tr>
          );
        })}
      </Table>
      {data && <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setFilters((f) => ({ ...f, page }))} />}
    </div>
  );
}
