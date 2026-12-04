import { useEffect, useRef } from 'react';
import { Award, BookOpen, Briefcase, ChevronLeft, ChevronRight, FolderGit2, GraduationCap, Languages, ListPlus, User, Wrench } from 'lucide-react';
import PersonalStep from './steps/PersonalStep';
import SummaryStep from './steps/SummaryStep';
import ExperienceStep from './steps/ExperienceStep';
import EducationStep from './steps/EducationStep';
import SkillsStep from './steps/SkillsStep';
import ProjectsStep from './steps/ProjectsStep';
import CertificationsStep from './steps/CertificationsStep';
import LanguagesStep from './steps/LanguagesStep';
import AdditionalStep from './steps/AdditionalStep';
import CategoryIcon from '../common/CategoryIcon';
import { useBuilder } from '../../context/BuilderContext';
import { useCatalog } from '../../context/CatalogContext';
import { sectionStatus } from '../../utils/completion';

export const STEPS = [
  { key: 'personal', label: 'Personal', icon: User, Component: PersonalStep },
  { key: 'summary', label: 'Summary', icon: BookOpen, Component: SummaryStep },
  { key: 'experience', label: 'Experience', icon: Briefcase, Component: ExperienceStep },
  { key: 'education', label: 'Education', icon: GraduationCap, Component: EducationStep },
  { key: 'skills', label: 'Skills', icon: Wrench, Component: SkillsStep },
  { key: 'projects', label: 'Projects', icon: FolderGit2, Component: ProjectsStep },
  { key: 'certifications', label: 'Certificates', icon: Award, Component: CertificationsStep },
  { key: 'languages', label: 'Languages', icon: Languages, Component: LanguagesStep },
  { key: 'additional', label: 'Additional', icon: ListPlus, Component: AdditionalStep },
];

const DOT = { complete: 'bg-mint', partial: 'bg-marker-deep', empty: 'bg-ink-200 dark:bg-ink-600' };

/** Multi-step content form with a section progress indicator. */
export default function ContentPanel({ step, setStep }) {
  const { cv, update, category } = useBuilder();
  const { categories } = useCatalog();
  const status = sectionStatus(cv);
  const scroller = useRef(null);
  const index = STEPS.findIndex((s) => s.key === step);
  const Current = STEPS[index]?.Component || PersonalStep;

  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [step]);
  useEffect(() => { document.getElementById(`step-tab-${step}`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }, [step]);

  const label = (s) => (s.key === 'projects' && category?.projectConfig?.title ? category.projectConfig.title : s.label);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-ink-100 px-4 pb-2 pt-3 dark:border-ink-700">
        <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink-500 dark:text-ink-300">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white" style={{ background: category?.color || '#3346D3' }}><CategoryIcon name={category?.icon} size={13} /></span>
          Profession
          <select value={cv.category} onChange={(e) => update('category', e.target.value)} className="ml-auto max-w-[60%] rounded-lg border border-ink-100 bg-transparent px-2 py-1 text-xs font-bold text-ink dark:border-ink-700 dark:text-white" aria-label="Profession">
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <div className="-mx-1 flex gap-1 overflow-x-auto pb-1 scrollbar-thin" role="tablist" aria-label="CV sections">
          {STEPS.map((s, i) => (
            <button key={s.key} id={`step-tab-${s.key}`} type="button" role="tab" aria-selected={step === s.key} onClick={() => setStep(s.key)}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${step === s.key ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'text-ink-500 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-700'}`}>
              <span className="tabular-nums opacity-60">{i + 1}</span>{label(s)}
              <span className={`h-1.5 w-1.5 rounded-full ${DOT[status[s.key]]}`} title={status[s.key]} />
            </button>
          ))}
        </div>
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 scrollbar-thin sm:px-5">
        <Current key={step} />
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-ink-100 px-4 py-3 dark:border-ink-700">
        <button type="button" className="btn-outline" disabled={index <= 0} onClick={() => setStep(STEPS[index - 1].key)}><ChevronLeft size={16} />Back</button>
        <span className="text-xs font-semibold text-ink-400">Step {index + 1} of {STEPS.length}</span>
        {index < STEPS.length - 1
          ? <button type="button" className="btn-primary" onClick={() => setStep(STEPS[index + 1].key)}>Next<ChevronRight size={16} /></button>
          : <button type="button" className="btn-dark" onClick={() => document.dispatchEvent(new CustomEvent('cvcraft:finish'))}>Finish</button>}
      </div>
    </div>
  );
}
