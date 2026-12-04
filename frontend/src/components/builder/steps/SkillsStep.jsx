import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import SortableList from '../../common/SortableList';
import { Toggle } from '../../common/FormFields';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { useBuilder } from '../../../context/BuilderContext';
import { SKILL_LEVELS, uid } from '../../../utils/cvSchema';

const GROUPS = [
  { key: 'technical', label: 'Technical skills', placeholder: 'Enter your technical skills' },
  { key: 'professional', label: 'Professional skills', placeholder: 'Enter your professional skills' },
  { key: 'soft', label: 'Soft skills', placeholder: 'Enter your soft skills' },
];

function SkillGroup({ group, skills, suggestions, onChange }) {
  const [value, setValue] = useState('');
  const names = skills.map((s) => s.name.toLowerCase());
  const add = (name) => {
    const n = name.trim().slice(0, 60);
    if (!n || names.includes(n.toLowerCase())) return;
    onChange([...skills, { id: uid(), name: n, level: '' }]);
  };
  const submit = (e) => {
    e.preventDefault();
    const seen = new Set(names);
    const parts = value.split(',').map((p) => p.trim().slice(0, 60)).filter((p) => p && !seen.has(p.toLowerCase()) && seen.add(p.toLowerCase()));
    if (parts.length) onChange([...skills, ...parts.map((name) => ({ id: uid(), name, level: '' }))]);
    setValue('');
  };
  const remaining = (suggestions || []).filter((s) => !names.includes(s.toLowerCase()));

  return (
    <section className="card p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">{group.label}</h3>
        <span className="text-xs text-ink-400">{skills.length} added</span>
      </div>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input value={value} onChange={(e) => setValue(e.target.value)} placeholder={group.placeholder} className="field py-2" aria-label={`Add ${group.label}`} />
        <button type="submit" className="btn-primary px-3" aria-label="Add skill"><Plus size={17} /></button>
      </form>
      {skills.length > 0 && (
        <SortableList
          className="mt-3 space-y-1.5"
          items={skills}
          onReorder={onChange}
          renderItem={(s, handle) => (
            <div className="flex items-center gap-1 rounded-xl border border-ink-100 bg-white py-1 pl-1 pr-1.5 dark:border-ink-700 dark:bg-ink-800">
              {handle}
              <input value={s.name} onChange={(e) => onChange(skills.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)))} className="min-w-0 flex-1 bg-transparent px-1 py-1 text-sm font-medium outline-none" aria-label="Skill name" />
              <select value={s.level || ''} onChange={(e) => onChange(skills.map((x) => (x.id === s.id ? { ...x, level: e.target.value } : x)))} className="rounded-lg border border-ink-100 bg-transparent px-1.5 py-1 text-xs dark:border-ink-700" aria-label="Skill level">
                {SKILL_LEVELS.map((l) => <option key={l} value={l}>{l || 'No level'}</option>)}
              </select>
              <button type="button" onClick={() => onChange(skills.filter((x) => x.id !== s.id))} className="rounded-md p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" aria-label={`Remove ${s.name}`}><X size={15} /></button>
            </div>
          )}
        />
      )}
      {remaining.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Suggested</p>
            <button type="button" className="text-xs font-bold text-cobalt-600 hover:underline dark:text-cobalt-300" onClick={() => onChange([...skills, ...remaining.slice(0, 6).map((name) => ({ id: uid(), name, level: '' }))])}>Add top {Math.min(6, remaining.length)}</button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {remaining.map((s) => (
              <button key={s} type="button" onClick={() => add(s)} className="chip border-dashed border-ink-200 text-ink-600 hover:border-cobalt-400 hover:bg-cobalt-50 hover:text-cobalt-700 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-cobalt-500/10"><Plus size={12} />{s}</button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function SkillsStep() {
  const { cv, update, category } = useBuilder();
  return (
    <div>
      <StepHeader title="Skills" text={`Add your skills or pick from suggestions for ${category?.name || 'your profession'}. Everything is editable.`} tips={STEP_TIPS.skills} />
      <div className="mb-4 card p-4">
        <Toggle checked={cv.customization.showSkillLevels !== false} onChange={(v) => update('customization.showSkillLevels', v)} label="Show skill levels" description="Display levels as bars/labels where the template supports it." />
      </div>
      <div className="space-y-4">
        {GROUPS.map((g) => <SkillGroup key={g.key} group={g} skills={cv.skills[g.key]} suggestions={category?.skills?.[g.key]} onChange={(v) => update(`skills.${g.key}`, v)} />)}
      </div>
    </div>
  );
}
