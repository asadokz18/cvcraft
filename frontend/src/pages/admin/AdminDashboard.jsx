import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Download, FileText, FolderKanban, LayoutTemplate, UserCheck, Users } from 'lucide-react';
import { BarList, PageHeader, StatCard } from '../../components/admin/AdminUI';
import { CardSkeleton, ErrorState } from '../../components/common/Feedback';
import { adminService } from '../../services/adminService';
import { useCatalog } from '../../context/CatalogContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { timeAgo } from '../../utils/format';

export default function AdminDashboard() {
  useDocumentTitle('Admin dashboard');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const { getCategory, getTemplate } = useCatalog();
  const load = useCallback(() => { setError(null); adminService.dashboard().then(setData).catch((e) => setError(e.message)); }, []);
  useEffect(() => { load(); }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><CardSkeleton count={8} className="h-32" /></div>;
  const { stats } = data;

  // fill the last 14 days so the chart has no gaps
  const byDay = Object.fromEntries(data.signupsByDay.map((d) => [d._id, d.count]));
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 86400000); const k = d.toISOString().slice(0, 10); return { k, day: d.getDate(), label: d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), n: byDay[k] || 0 }; });
  const maxDay = Math.max(1, ...days.map((d) => d.n));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title="Dashboard" text="Platform overview and recent activity." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={stats.totalUsers} sub={`+${stats.newUsers30} in the last 30 days`} />
        <StatCard icon={FileText} label="Total CVs created" value={stats.totalCVs} sub={`+${stats.newCVs30} in the last 30 days`} tone="mint" />
        <StatCard icon={Download} label="Total downloads" value={stats.totalDownloads} sub="PDF + ATS PDF exports" tone="marker" />
        <StatCard icon={UserCheck} label="Verified users" value={stats.verifiedUsers} sub={`${stats.totalUsers ? Math.round((stats.verifiedUsers / stats.totalUsers) * 100) : 0}% of all users`} tone="ink" />
        <StatCard icon={LayoutTemplate} label="Templates" value={stats.totalTemplates} sub={`${stats.premiumTemplates} premium`} />
        <StatCard icon={FolderKanban} label="Categories" value={stats.totalCategories} tone="mint" />
        <StatCard icon={Crown} label="Premium users" value={stats.premiumUsers} tone="marker" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-3">
          <h2 className="font-bold">New sign-ups · last 14 days</h2>
          <div className="mt-5 flex h-40 items-end gap-1.5 sm:gap-2" role="img" aria-label="Sign-ups per day">
            {days.map((d) => (
              <div key={d.k} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold tabular-nums text-ink-400 opacity-0 group-hover:opacity-100">{d.n}</span>
                <div className="w-full rounded-t-md bg-cobalt-500/85 transition group-hover:bg-cobalt-500" style={{ height: `${Math.max(3, (d.n / maxDay) * 100)}%` }} title={`${d.label}: ${d.n}`} />
                <span className="hidden text-[10px] text-ink-400 sm:block">{d.day}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5"><h2 className="mb-4 font-bold">CVs by category</h2><BarList items={data.cvsByCategory} labelOf={(i) => getCategory(i._id)?.name || i._id} /></section>
        <section className="card p-5"><h2 className="mb-4 font-bold">CVs by template</h2><BarList items={data.cvsByTemplate} labelOf={(i) => getTemplate(i._id)?.name || i._id} /></section>
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Recent users</h2><Link to="/admin/users" className="text-xs font-bold text-cobalt-600 dark:text-cobalt-300">Manage</Link></div>
          <ul className="divide-y divide-ink-100 dark:divide-ink-700">
            {data.recentUsers.map((u) => <li key={u._id} className="flex items-center justify-between gap-2 py-2.5 text-sm"><span className="min-w-0"><b className="block truncate">{u.name}</b><span className="block truncate text-xs text-ink-400">{u.email}</span></span><span className="shrink-0 text-xs text-ink-400">{timeAgo(u.createdAt)}</span></li>)}
          </ul>
        </section>
        <section className="card p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Recently edited CVs</h2><Link to="/admin/cvs" className="text-xs font-bold text-cobalt-600 dark:text-cobalt-300">View all</Link></div>
          <ul className="divide-y divide-ink-100 dark:divide-ink-700">
            {data.recentCVs.map((c) => <li key={c._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"><span><b>{c.title}</b> <span className="text-ink-400">by {c.user?.name || 'deleted user'}</span></span><span className="text-xs text-ink-400">{getCategory(c.category)?.name} · {getTemplate(c.template)?.name} · {timeAgo(c.updatedAt)}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
