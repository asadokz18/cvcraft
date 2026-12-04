import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import CVCard from '../../components/dashboard/CVCard';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton, ErrorState } from '../../components/common/Feedback';
import useMyCVs from '../../hooks/useMyCVs';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function MyCVs() {
  useDocumentTitle('My CVs');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('updated');
  useEffect(() => { const t = setTimeout(() => setQuery(search.trim()), 350); return () => clearTimeout(t); }, [search]);
  const { cvs, loading, error, reload, duplicate, remove, download, downloadAts, busy } = useMyCVs({ search: query || undefined, sort });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><h1 className="text-3xl font-extrabold">My CVs</h1><p className="mt-1 text-ink-500 dark:text-ink-300">Create multiple versions and tailor each one to a job.</p></div>
        <Link to="/categories" className="btn-primary"><Plus size={17} />Create New CV</Link>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by CV name…" className="field pl-10" aria-label="Search CVs" />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="field sm:w-52" aria-label="Sort CVs">
          <option value="updated">Recently edited</option><option value="created">Newest first</option><option value="title">Name (A–Z)</option>
        </select>
      </div>
      <div className="mt-6">
        {error ? <ErrorState message={error} onRetry={reload} />
          : loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"><CardSkeleton count={4} className="h-96" /></div>
            : cvs.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {cvs.map((cv) => <CVCard key={cv._id} cv={cv} onDuplicate={duplicate} onDelete={remove} onDownload={download} onDownloadAts={downloadAts} busy={busy} />)}
              </div>
            ) : query
              ? <EmptyState variant="search" title="No CVs found" message={`No CV name matches “${query}”.`} action={<button type="button" className="btn-outline" onClick={() => setSearch('')}>Clear search</button>} />
              : <EmptyState title="You haven't saved any CVs yet" message="Pick a profession and template to get started." action={<Link to="/categories" className="btn-primary"><Plus size={16} />Create your first CV</Link>} />}
      </div>
    </div>
  );
}
