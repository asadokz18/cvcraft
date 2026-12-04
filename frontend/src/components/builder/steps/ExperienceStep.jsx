import { Plus } from 'lucide-react';
import EntryList from '../EntryList';
import SmartTextarea from '../SmartTextarea';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { Input, Select } from '../../common/FormFields';
import { useBuilder } from '../../../context/BuilderContext';
import { EMPLOYMENT_TYPES, emptyExperience } from '../../../utils/cvSchema';
import { formatRange } from '../../../utils/format';

const appendLine = (text, line) => (text?.trim() ? `${text.replace(/\s+$/, '')}\n${line}` : line);

export default function ExperienceStep() {
  const { cv, update, category } = useBuilder();
  const examples = category?.experienceExamples || [];
  return (
    <div>
      <StepHeader title="Work experience" text="Add your roles, most recent first. Drag to reorder. Each line becomes a bullet point." tips={STEP_TIPS.experience} />
      <EntryList
        items={cv.experience}
        onChange={(v) => update('experience', v)}
        create={emptyExperience}
        noun="experience"
        addLabel="Add work experience"
        emptyText="No experience yet. Students and fresh graduates can add internships, freelance or volunteer work instead."
        summary={(e) => ({ title: [e.jobTitle, e.company].filter(Boolean).join(' · '), subtitle: formatRange(e.startDate, e.endDate, e.current) })}
        renderFields={(e, set) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Job title" required value={e.jobTitle} onChange={(x) => set('jobTitle', x.target.value)} placeholder="Enter your job title" />
              <Input label="Company name" required value={e.company} onChange={(x) => set('company', x.target.value)} placeholder="Enter company name" />
              <Select label="Employment type" value={e.employmentType} onChange={(x) => set('employmentType', x.target.value)} options={EMPLOYMENT_TYPES} />
              <Input label="Location" value={e.location} onChange={(x) => set('location', x.target.value)} placeholder="Enter job location" />
              <Input label="Start date" type="month" value={e.startDate} onChange={(x) => set('startDate', x.target.value)} />
              <Input label="End date" type="month" value={e.current ? '' : e.endDate} disabled={e.current} min={e.startDate || undefined} onChange={(x) => set('endDate', x.target.value)} hint={e.current ? 'Shown as “Present”' : undefined} />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="h-4 w-4 rounded accent-cobalt-500" checked={Boolean(e.current)} onChange={(x) => set('current', x.target.checked)} />I currently work here
            </label>
            <SmartTextarea label="Job responsibilities" rows={5} value={e.responsibilities} onChange={(v) => set('responsibilities', v)} placeholder="Enter your job responsibilities (one per line)" />
            <SmartTextarea label="Key achievements" rows={3} value={e.achievements} onChange={(v) => set('achievements', v)} placeholder="Enter your key achievements (one per line)" />
            {examples.length > 0 && (
              <div className="rounded-xl border border-ink-100 p-3 dark:border-ink-700">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Example bullet points for {category.name}</p>
                <p className="mb-2 mt-0.5 text-[11px] text-ink-400">Click to add, then edit — replace every [placeholder] with your real numbers.</p>
                {examples.map((ex) => (
                  <div key={ex.title} className="mt-2">
                    <p className="mb-1 text-xs font-semibold">{ex.title}</p>
                    <div className="flex flex-col gap-1.5">
                      {ex.bullets.map((b) => (
                        <button key={b} type="button" onClick={() => set('responsibilities', appendLine(e.responsibilities, b))} disabled={e.responsibilities?.includes(b)}
                          className="flex items-start gap-1.5 rounded-lg bg-ink-50 px-2.5 py-1.5 text-left text-xs transition hover:bg-cobalt-50 disabled:opacity-40 dark:bg-ink-900 dark:hover:bg-cobalt-500/10">
                          <Plus size={13} className="mt-0.5 shrink-0 text-cobalt-500" />{b}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      />
    </div>
  );
}
