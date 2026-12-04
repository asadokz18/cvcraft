import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, LayoutTemplate, ScanLine } from 'lucide-react';
import ScaledCV from '../templates/ScaledCV';
import { useCatalog } from '../../context/CatalogContext';
import { buildSampleCV } from '../../utils/sampleCV';
import { Skeleton } from '../common/Feedback';

export default function Hero({ stats }) {
  const { templates } = useCatalog();
  const sample = buildSampleCV();
  const tpl = templates.find((t) => t.slug === 'tech-professional') || templates[0];
  const tpl2 = templates.find((t) => t.slug === 'executive') || templates[1];
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(18,26,51,.08)_1px,transparent_0)] [background-size:22px_22px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,.06)_1px,transparent_0)]" />
      <div className="container-page relative grid grid-cols-1 items-center gap-14 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
        <div className="min-w-0 animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-600 shadow-card dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200">
            <span className="h-2 w-2 rounded-full bg-mint" />17 professions · 20 templates · free PDF export
          </p>
          <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.1rem]">
            Build Your <span className="highlight">Professional CV.</span><br />Create Your Future.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500 dark:text-ink-300">
            Create a stunning, professional, and ATS-friendly CV in minutes. Choose your profession, customize your design, and download your resume without any design experience.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/categories" className="btn-primary px-6 py-3.5 text-base">Create Your CV <ArrowRight size={18} /></Link>
            <Link to="/templates" className="btn-outline px-6 py-3.5 text-base"><LayoutTemplate size={18} />Explore Templates</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink-500 dark:text-ink-300">
            {['No sign-up needed to start', 'ATS-friendly export', 'Pixel-perfect A4 PDF'].map((t) => <li key={t} className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-mint" />{t}</li>)}
          </ul>
          {stats && (
            <dl className="mt-10 flex gap-8 border-t border-ink-100 pt-6 dark:border-ink-800">
              {[[stats.cvs, 'CVs created'], [stats.downloads, 'PDF downloads'], [stats.templates, 'Templates']].map(([n, l]) => (
                <div key={l}><dt className="sr-only">{l}</dt><dd className="font-display text-3xl font-extrabold">{Number(n || 0).toLocaleString()}</dd><p className="text-xs font-semibold text-ink-400">{l}</p></div>
              ))}
            </dl>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-[520px] animate-rise [animation-delay:.15s]">
          <div className="absolute -left-6 top-10 hidden w-[58%] -rotate-6 overflow-hidden rounded-lg opacity-90 shadow-lift sm:block">
            {tpl2 ? <ScaledCV cv={sample} template={tpl2} /> : <Skeleton className="aspect-[794/1123]" />}
          </div>
          <div className="relative ml-auto w-[82%] rotate-2 overflow-hidden rounded-lg shadow-page ring-1 ring-ink-900/5 transition duration-500 hover:rotate-0">
            {tpl ? <ScaledCV cv={sample} template={tpl} /> : <Skeleton className="aspect-[794/1123]" />}
          </div>
          <div className="absolute -left-2 bottom-16 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-lift dark:bg-ink-800 sm:-left-10">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint-soft text-mint"><ScanLine size={20} /></span>
            <div><p className="text-sm font-bold">ATS-friendly</p><p className="text-xs text-ink-400">Parses cleanly</p></div>
          </div>
          <div className="absolute -right-2 top-6 rounded-2xl bg-ink p-3 text-white shadow-lift sm:-right-6">
            <p className="text-[11px] font-semibold text-ink-300">CV completion</p>
            <div className="mt-1.5 flex items-center gap-2"><div className="h-2 w-24 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[92%] rounded-full bg-marker" /></div><b className="text-sm">92%</b></div>
          </div>
        </div>
      </div>
    </section>
  );
}
