import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Quote } from 'lucide-react';
import SectionHeading from './SectionHeading';
import CategoryIcon from '../common/CategoryIcon';
import TemplateCard from '../templates/TemplateCard';
import { CardSkeleton } from '../common/Feedback';
import { useCatalog } from '../../context/CatalogContext';
import { buildSampleCV } from '../../utils/sampleCV';
import { FAQ, FEATURES, HOW_IT_WORKS, TESTIMONIALS, WHY_US } from '../../utils/siteContent';

export function PopularCategories() {
  const { categories, loading } = useCatalog();
  return (
    <section className="container-page py-20">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading center={false} eyebrow="Professions" title="A CV builder that knows your field" text="Each profession comes with its own skills, example bullet points, project sections and recommended templates." />
        <Link to="/categories" className="btn-outline shrink-0">All 17 professions <ArrowRight size={16} /></Link>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {loading ? <CardSkeleton count={8} className="h-28" /> : categories.slice(0, 8).map((c) => (
          <Link key={c.slug} to={`/templates?category=${c.slug}`} className="group card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-cobalt-200 hover:shadow-lift sm:p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white transition group-hover:scale-110" style={{ background: c.color }}><CategoryIcon name={c.icon} size={20} /></span>
            <span className="min-w-0"><span className="block truncate text-sm font-bold sm:text-base">{c.name}</span><span className="text-xs text-ink-400">{c.skills?.technical?.length || 0}+ suggested skills</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FeaturedTemplates() {
  const { templates, loading, getCategory } = useCatalog();
  const featured = templates.filter((t) => t.isFeatured).slice(0, 4);
  const sample = buildSampleCV(getCategory('ui-ux-designer'));
  const navigate = useNavigate();
  return (
    <section className="bg-white py-20 dark:bg-ink-900">
      <div className="container-page">
        <SectionHeading eyebrow="Templates" title="Recruiter-approved designs" text="Modern, classic, creative and ATS-optimised templates. Every one works with the editor and can be fully customised." />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? <CardSkeleton count={4} className="h-96" /> : featured.map((t) => (
            <TemplateCard key={t.slug} template={t} cv={sample} compact onPreview={() => navigate(`/templates?preview=${t.slug}`)} onUse={() => navigate(`/categories?template=${t.slug}`)} />
          ))}
        </div>
        <div className="mt-10 text-center"><Link to="/templates" className="btn-dark px-6 py-3">Browse all templates <ArrowRight size={16} /></Link></div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="container-page scroll-mt-20 py-20">
      <SectionHeading eyebrow="How it works" title="From blank page to job-ready in four steps" />
      <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS.map((s, i) => (
          <li key={s.title} className="card relative p-6">
            <span className="font-display text-5xl font-extrabold text-cobalt-100 dark:text-cobalt-500/25">0{i + 1}</span>
            <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function WhyChooseUs() {
  return (
    <section className="bg-ink-950 py-20 text-white">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[.18em] text-marker">Why CVCraft</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">Designed to get you interviews, not just look pretty.</h2>
          <p className="mt-4 text-ink-300">Clean structure, readable typography and content guidance tailored to what recruiters in your field look for.</p>
          <Link to="/categories" className="btn-marker mt-8 px-6 py-3">Start building <ArrowRight size={16} /></Link>
        </div>
        <div className="grid gap-4">
          {WHY_US.map((w) => (
            <div key={w.title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-marker text-ink"><CategoryIcon name={w.icon} size={20} /></span>
              <div><h3 className="font-bold">{w.title}</h3><p className="mt-1 text-sm text-ink-300">{w.text}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow="Features & benefits" title="Everything you need for a standout CV" />
      <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 dark:border-ink-700 dark:bg-ink-700 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="bg-white p-6 transition hover:bg-cobalt-50/50 dark:bg-ink-800 dark:hover:bg-ink-700/60">
            <CategoryIcon name={f.icon} size={22} className="text-cobalt-500" />
            <h3 className="mt-4 font-bold">{f.title}</h3>
            <p className="mt-1.5 text-sm text-ink-500 dark:text-ink-300">{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const list = TESTIMONIALS.filter((t) => t.verified || import.meta.env.DEV);
  if (!list.length) return null;
  return (
    <section className="bg-white py-20 dark:bg-ink-900">
      <div className="container-page">
        <SectionHeading eyebrow="Testimonials" title="Loved by job seekers" />
        {import.meta.env.DEV && list.some((t) => !t.verified) && (
          <p className="mx-auto mt-4 max-w-xl rounded-lg bg-marker-soft px-3 py-2 text-center text-xs font-semibold text-ink">Development preview: placeholder testimonials. Add real quotes in src/utils/siteContent.js — unverified ones are hidden in production.</p>
        )}
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {list.map((t, i) => (
            <figure key={i} className="card flex flex-col p-6">
              <Quote size={28} className="text-marker-deep" />
              <blockquote className="mt-3 flex-1 text-ink-700 dark:text-ink-200">“{t.text}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-ink-100 pt-4 dark:border-ink-700">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-cobalt-100 font-bold text-cobalt-700 dark:bg-cobalt-500/20 dark:text-cobalt-200">{t.name.charAt(0)}</span>
                <span><b className="block text-sm">{t.name}</b><span className="text-xs text-ink-400">{t.role}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FAQSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="container-page scroll-mt-20 py-20">
      <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
      <div className="mx-auto mt-10 max-w-3xl divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white dark:divide-ink-700 dark:border-ink-700 dark:bg-ink-800">
        {FAQ.map((f, i) => (
          <div key={f.q}>
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold sm:px-6" aria-expanded={open === i}>
              {f.q}<ChevronDown size={18} className={`shrink-0 text-ink-400 transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <p className="animate-rise px-5 pb-5 text-sm leading-relaxed text-ink-500 [animation-duration:.3s] dark:text-ink-300 sm:px-6">{f.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="container-page pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-cobalt-500 px-6 py-14 text-center text-white sm:px-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-marker/20" />
        <h2 className="relative text-3xl font-extrabold sm:text-5xl">Your next job starts with a great CV.</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-cobalt-100">Pick your profession and have a polished, downloadable CV in minutes.</p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/categories" className="btn-marker px-6 py-3.5 text-base">Create Your CV <ArrowRight size={18} /></Link>
          <Link to="/templates" className="btn px-6 py-3.5 text-base text-white ring-1 ring-white/40 hover:bg-white/10">Explore Templates</Link>
        </div>
      </div>
    </section>
  );
}
