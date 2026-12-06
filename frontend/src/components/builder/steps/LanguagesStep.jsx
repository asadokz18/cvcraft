import { Plus, X } from 'lucide-react';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import SortableList from '../../common/SortableList';
import { useBuilder } from '../../../context/BuilderContext';
import { LANGUAGE_LEVELS, emptyLanguage, uid } from '../../../utils/cvSchema';

const COMMON = ['English', 'Urdu', 'Pashto', 'Arabic', 'Hindi', 'Punjabi', 'Spanish', 'French', 'German', 'Mandarin', 'Portuguese', 'Turkish'];

export default function LanguagesStep() {
  const { cv, update } = useBuilder();
  const list = cv.languages;
  const set = (v) => update('languages', v);
  const names = list.map((l) => l.name.toLowerCase());
  return (
    <div>
      <StepHeader title="Languages" text="Languages you speak and your proficiency level." tips={STEP_TIPS.languages} />
      {list.length > 0 && (
        <SortableList items={list} onReorder={set} renderItem={(l, handle) => (
          <div className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white p-1.5 dark:border-ink-700 dark:bg-ink-800">
            {handle}
            <input value={l.name} onChange={(e) => set(list.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x)))} placeholder="Enter language name" className="field flex-1 py-2" aria-label="Language name" />
            <select value={l.level} onChange={(e) => set(list.map((x) => (x.id === l.id ? { ...x, level: e.target.value } : x)))} className="field w-36 py-2" aria-label="Proficiency level">
              {LANGUAGE_LEVELS.map((lv) => <option key={lv}>{lv}</option>)}
            </select>
            <button type="button" onClick={() => set(list.filter((x) => x.id !== l.id))} className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" aria-label={`Remove ${l.name || 'language'}`}><X size={16} /></button>
          </div>
        )} />
      )}
      <button type="button" onClick={() => set([...list, emptyLanguage()])} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 py-3 text-sm font-bold text-cobalt-600 hover:border-cobalt-300 hover:bg-cobalt-50 dark:border-ink-700 dark:text-cobalt-300 dark:hover:bg-cobalt-500/10"><Plus size={17} />Add language</button>
      <div className="mt-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">Quick add</p>
        <div className="flex flex-wrap gap-1.5">
          {COMMON.filter((n) => !names.includes(n.toLowerCase())).map((n) => (
            <button key={n} type="button" onClick={() => set([...list, { id: uid(), name: n, level: 'Professional' }])} className="chip border-dashed border-ink-200 text-ink-600 hover:border-cobalt-400 hover:bg-cobalt-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-cobalt-500/10"><Plus size={12} />{n}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
