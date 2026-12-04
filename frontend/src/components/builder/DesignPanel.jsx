import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import SortableList from '../common/SortableList';
import { ColorInput, RangeInput, Select, Toggle } from '../common/FormFields';
import { useBuilder } from '../../context/BuilderContext';
import { useConfirm } from '../../context/ConfirmContext';
import { resolveStyle } from '../../templates/cvModel';
import { DEFAULT_CUSTOMIZATION, FONT_OPTIONS, OPTIONAL_SECTIONS, SECTION_LABELS } from '../../utils/cvSchema';

const PRESETS = ['#2563eb', '#3346d3', '#0d9488', '#16a34a', '#ea580c', '#dc2626', '#db2777', '#7c3aed', '#0f172a', '#b45309', '#9f1239', '#000000'];
const Group = ({ title, children }) => (
  <section className="space-y-3 border-b border-ink-100 pb-5 dark:border-ink-700">
    <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400">{title}</h3>{children}
  </section>
);

/** Design customisation: colours, typography, spacing, layout and section order/visibility. */
export default function DesignPanel() {
  const { cv, update, replace, template } = useBuilder();
  const confirm = useConfirm();
  const c = cv.customization;
  const s = resolveStyle(template, c);
  const set = (k, v) => update(`customization.${k}`, v);
  const hasSidebar = ['sidebar', 'executive'].includes(template?.layout);

  const toggleHidden = (k) => set('hiddenSections', s.hidden.includes(k) ? s.hidden.filter((x) => x !== k) : [...s.hidden, k]);
  const reset = async () => {
    if (await confirm({ title: 'Reset design?', message: 'Colours, fonts, spacing and section order go back to the template defaults. Your content is not affected.', confirmLabel: 'Reset' })) {
      replace((prev) => ({ ...prev, customization: { ...DEFAULT_CUSTOMIZATION } }));
    }
  };

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 scrollbar-thin sm:px-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-extrabold">Design</h2><p className="text-sm text-ink-500 dark:text-ink-300">Template: <b>{template?.name}</b></p></div>
        <button type="button" className="btn-ghost text-xs" onClick={reset}><RotateCcw size={14} />Reset</button>
      </div>

      <Group title="Accent colour">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p} type="button" onClick={() => set('primaryColor', p)} aria-label={`Use colour ${p}`}
              className={`h-8 w-8 rounded-full ring-offset-2 transition hover:scale-110 dark:ring-offset-ink-800 ${s.primary.toLowerCase() === p ? 'ring-2 ring-ink dark:ring-white' : ''}`} style={{ background: p }} />
          ))}
        </div>
      </Group>

      <Group title="Colours">
        <ColorInput label="Primary" value={s.primary} onChange={(v) => set('primaryColor', v)} />
        <ColorInput label="Background" value={s.bg} onChange={(v) => set('backgroundColor', v)} />
        <ColorInput label="Text" value={s.text} onChange={(v) => set('textColor', v)} />
        <ColorInput label="Headings" value={s.heading} onChange={(v) => set('headingColor', v)} />
        {hasSidebar && <ColorInput label="Sidebar / header" value={s.sidebar} onChange={(v) => set('sidebarColor', v)} />}
      </Group>

      <Group title="Typography">
        <Select label="Font family" value={s.font} onChange={(e) => set('fontFamily', e.target.value)} options={FONT_OPTIONS} />
        <RangeInput label="Font size" value={s.fontSize} min={8.5} max={12} step={0.5} unit="pt" onChange={(v) => set('fontSize', v)} />
        <RangeInput label="Line spacing" value={s.lineHeight} min={1.1} max={1.9} step={0.05} onChange={(v) => set('lineHeight', Number(v.toFixed(2)))} />
      </Group>

      <Group title="Spacing">
        <RangeInput label="Section spacing" value={s.spacing} min={6} max={32} unit="px" onChange={(v) => set('sectionSpacing', v)} />
        <RangeInput label="Page margins" value={s.margin} min={20} max={72} step={2} unit="px" onChange={(v) => set('margin', v)} />
      </Group>

      <Group title="Page layout">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-ink-100 p-1 dark:bg-ink-900" role="radiogroup" aria-label="Columns">
          {[['auto', 'Template'], ['one', 'One column'], ['two', 'Two columns']].map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={(c.columns || 'auto') === v} disabled={template?.layout === 'ats' && v === 'two'} onClick={() => set('columns', v)}
              className={`rounded-lg px-2 py-2 text-xs font-bold transition disabled:opacity-40 ${(c.columns || 'auto') === v ? 'bg-white shadow-card dark:bg-ink-700' : 'text-ink-500'}`}>{l}</button>
          ))}
        </div>
        <Toggle checked={c.showPhoto !== false} onChange={(v) => set('showPhoto', v)} label="Profile photo" description={template?.layout === 'ats' ? 'Not shown in the ATS template.' : 'Show your photo when the template supports it.'} />
        <Toggle checked={c.showIcons !== false} onChange={(v) => set('showIcons', v)} label="Contact icons" />
        <Toggle checked={c.showSkillLevels !== false} onChange={(v) => set('showSkillLevels', v)} label="Skill levels" />
      </Group>

      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400">Section order & visibility</h3>
        <p className="text-xs text-ink-400">Drag to reorder. Click the eye to hide a section. Rename headings inline.</p>
        <SortableList
          className="space-y-1.5"
          items={s.order}
          getId={(k) => k}
          onReorder={(order) => replace((prev) => ({ ...prev, customization: { ...prev.customization, sectionOrder: order, orderCustomized: true } }))}
          renderItem={(k, handle) => {
            const hidden = s.hidden.includes(k);
            const optionalOff = OPTIONAL_SECTIONS.includes(k) && !(cv.enabledSections || []).includes(k);
            return (
              <div className={`flex items-center gap-1 rounded-xl border border-ink-100 bg-white py-1 pl-1 pr-1.5 dark:border-ink-700 dark:bg-ink-800 ${hidden || optionalOff ? 'opacity-55' : ''}`}>
                {handle}
                <input value={c.sectionTitles?.[k] ?? ''} placeholder={SECTION_LABELS[k]} onChange={(e) => set('sectionTitles', { ...(c.sectionTitles || {}), [k]: e.target.value.slice(0, 40) })}
                  className="min-w-0 flex-1 bg-transparent px-1 py-1 text-sm font-semibold outline-none placeholder:text-ink-700 dark:placeholder:text-ink-100" aria-label={`Heading for ${SECTION_LABELS[k]}`} />
                {optionalOff && <span className="text-[10px] font-semibold text-ink-400">disabled</span>}
                <button type="button" onClick={() => toggleHidden(k)} className="rounded-md p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-700" aria-label={hidden ? `Show ${SECTION_LABELS[k]}` : `Hide ${SECTION_LABELS[k]}`}>
                  {hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            );
          }}
        />
      </section>
    </div>
  );
}
