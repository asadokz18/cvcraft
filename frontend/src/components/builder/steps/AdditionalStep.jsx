import { Sparkles } from 'lucide-react';
import EntryList, { ConfigFields } from '../EntryList';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { Toggle } from '../../common/FormFields';
import Badge from '../../common/Badge';
import { useBuilder } from '../../../context/BuilderContext';
import { ADDITIONAL_FIELDS, OPTIONAL_SECTIONS, SECTION_LABELS, emptyAdditional } from '../../../utils/cvSchema';
import { formatMonth } from '../../../utils/format';

const DESCRIPTIONS = {
  awards: 'Recognition, prizes and notable achievements.', volunteer: 'Unpaid work for causes and communities.', internships: 'Internship roles — great for students and graduates.',
  publications: 'Articles, papers, books or blog posts.', references: 'People who can vouch for your work.', hobbies: 'Interests that show personality or relevant skills.',
  memberships: 'Professional bodies and associations.',
};

export default function AdditionalStep() {
  const { cv, update, replace, category } = useBuilder();
  const enabled = cv.enabledSections || [];
  const recommended = category?.recommendedSections || [];
  const toggle = (k, on) => replace((prev) => {
    const next = on ? [...new Set([...(prev.enabledSections || []), k])] : (prev.enabledSections || []).filter((x) => x !== k);
    const additional = on && !prev.additional[k]?.length ? { ...prev.additional, [k]: [emptyAdditional(k)] } : prev.additional;
    return { ...prev, enabledSections: next, additional };
  });

  return (
    <div>
      <StepHeader title="Additional sections" text="Enable optional sections that strengthen your CV. Disabled sections never appear." tips={STEP_TIPS.additional} />
      <div className="space-y-3">
        {OPTIONAL_SECTIONS.map((k) => {
          const on = enabled.includes(k);
          const fields = ADDITIONAL_FIELDS[k];
          return (
            <section key={k} className={`rounded-2xl border p-4 transition ${on ? 'border-cobalt-200 bg-white dark:border-cobalt-500/40 dark:bg-ink-800' : 'border-ink-100 dark:border-ink-700'}`}>
              <Toggle checked={on} onChange={(v) => toggle(k, v)} label={<span className="inline-flex items-center gap-2">{SECTION_LABELS[k]}{recommended.includes(k) && <Badge tone="info"><Sparkles size={10} />Suggested</Badge>}</span>} description={DESCRIPTIONS[k]} />
              {on && (
                <div className="mt-4">
                  <EntryList
                    items={cv.additional[k] || []}
                    onChange={(v) => update(`additional.${k}`, v)}
                    create={() => emptyAdditional(k)}
                    noun={k === 'hobbies' ? 'interest' : 'item'}
                    addLabel={`Add ${k === 'hobbies' ? 'interest' : 'item'}`}
                    summary={(e) => ({ title: e.title || e.role || e.name, subtitle: [e.issuer || e.organization || e.company || e.publisher || e.position, formatMonth(e.date || e.startDate || e.since)].filter(Boolean).join(' · ') })}
                    renderFields={(item, set) => <ConfigFields fields={fields.map((f) => ({ ...f, full: f.type === 'textarea' || fields.length === 1 }))} item={item} set={set} />}
                  />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
