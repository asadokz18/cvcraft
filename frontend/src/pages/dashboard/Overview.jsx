import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, Download, FileText, Heart, Lightbulb, MailWarning, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import CVCard from '../../components/dashboard/CVCard';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton, Spinner } from '../../components/common/Feedback';
import { Avatar } from '../../components/layout/UserMenu';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import useMyCVs from '../../hooks/useMyCVs';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';

const TIPS = ['Tailor your CV for each job — duplicate it and adjust skills and summary to match the description.', 'Keep it to 1–2 pages. Recruiters spend seconds on a first scan.', 'Use the ATS PDF export when applying through online job portals.', 'Quantify achievements with real numbers you can explain in an interview.'];

export default function Overview() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { cvs, loading, duplicate, remove, download, downloadAts, busy } = useMyCVs({ sort: 'updated' });
  const [stats, setStats] = useState(null);
  const [sending, setSending] = useState(false);
  useEffect(() => { userService.getProfile().then((r) => setStats(r.stats)).catch(() => {}); }, [cvs.length]);

  const resend = async () => {
    setSending(true);
    try { const r = await authService.resendVerification(); toast.success(r.message); } catch (e) { toast.error(e.message); } finally { setSending(false); }
  };
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const tip = TIPS[new Date().getDate() % TIPS.length];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {!user.isVerified && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200 sm:flex-row sm:items-center">
          <MailWarning size={20} className="shrink-0" />
          <p className="flex-1">Please verify your email address <b>{user.email}</b> to secure your account.</p>
          <button type="button" className="btn-outline py-1.5 text-xs" onClick={resend} disabled={sending}>{sending && <Spinner size={13} />}Resend email</button>
        </div>
      )}

      <section className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl bg-ink p-7 text-white">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-cobalt-500/40 blur-2xl" />
          <p className="relative text-sm font-semibold text-ink-300">{greeting},</p>
          <h1 className="relative mt-1 text-3xl font-extrabold sm:text-4xl">{user.name.split(' ')[0]} <span className="text-marker">👋</span></h1>
          <p className="relative mt-3 max-w-md text-ink-300">{cvs.length ? 'Pick up where you left off, or create a tailored version for your next application.' : 'Let’s build your first professional CV. It only takes a few minutes.'}</p>
          <div className="relative mt-6 flex flex-wrap gap-3">
            <Link to="/categories" className="btn-marker"><Plus size={17} />Create New CV</Link>
            {cvs[0] && <Link to={`/builder/${cvs[0]._id}`} className="btn px-4 text-white ring-1 ring-white/30 hover:bg-white/10">Continue “{cvs[0].title.slice(0, 22)}”<ArrowRight size={16} /></Link>}
          </div>
        </div>
        <div className="card flex flex-col p-6">
          <div className="flex items-center gap-4">
            <Avatar user={user} size={56} />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">{user.name}</p>
              <p className="truncate text-sm text-ink-400">{user.email}</p>
              <div className="mt-1 flex gap-1.5">{user.plan === 'premium' ? <Badge tone="premium"><Crown size={11} />Premium</Badge> : <Badge>Free plan</Badge>}{user.isVerified && <Badge tone="free">Verified</Badge>}</div>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[[FileText, stats?.cvCount ?? cvs.length, 'CVs'], [Download, stats?.downloads ?? 0, 'Downloads'], [Heart, user.savedTemplates?.length || 0, 'Saved']].map(([Icon, n, l]) => (
              <div key={l} className="rounded-xl bg-ink-50 p-3 dark:bg-ink-900"><Icon size={16} className="mx-auto text-cobalt-500" /><dd className="mt-1 font-display text-2xl font-extrabold">{n}</dd><dt className="text-xs text-ink-400">{l}</dt></div>
            ))}
          </dl>
          <p className="mt-auto pt-4 text-xs text-ink-400">Member since {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })} · <Link to="/dashboard/settings" className="font-semibold text-cobalt-600 hover:underline dark:text-cobalt-300">Edit profile</Link></p>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Recently edited</h2>
          {cvs.length > 0 && <Link to="/dashboard/cvs" className="text-sm font-bold text-cobalt-600 hover:underline dark:text-cobalt-300">View all ({cvs.length})</Link>}
        </div>
        {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><CardSkeleton count={4} className="h-96" /></div>
          : cvs.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cvs.slice(0, 4).map((cv) => <CVCard key={cv._id} cv={cv} onDuplicate={duplicate} onDelete={remove} onDownload={download} onDownloadAts={downloadAts} busy={busy} />)}
            </div>
          ) : <EmptyState title="No CVs yet" message="Your saved CVs will appear here. Start by choosing your profession." action={<Link to="/categories" className="btn-primary"><Plus size={16} />Create your first CV</Link>} />}
      </section>

      <section className="flex items-start gap-3 rounded-2xl bg-marker-soft/70 p-5 dark:bg-marker/10">
        <Lightbulb className="mt-0.5 shrink-0 text-marker-deep" size={20} />
        <div><p className="text-sm font-bold">Resume tip of the day</p><p className="mt-1 text-sm text-ink-600 dark:text-ink-200">{tip}</p></div>
      </section>
    </div>
  );
}
