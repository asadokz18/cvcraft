import { Plus } from 'lucide-react';
import EntryList from '../EntryList';
import SmartTextarea from '../SmartTextarea';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { Input } from '../../common/FormFields';
import { useBuilder } from '../../../context/BuilderContext';
import { emptyEducation } from '../../../utils/cvSchema';

const YEAR = { type: 'number', min: 1950, max: new Date().getFullYear() + 8, step: 1 };
const DEGREE_OPTIONS = ['BS', 'MS / M.Phil', 'PhD', 'B.Sc.', 'BA', 'F.Sc.', 'ICS', 'I.Com', 'FA', 'Matric', 'O-Levels', 'A-Levels', 'Diploma'];

export default function EducationStep() {
  const { cv, update } = useBuilder();
  const quickAdd = (degree) => update('education', [...cv.education, { ...emptyEducation(), degree }]);

  return (
    <div>
      <StepHeader title="Education" text="Degrees, intermediate, matric, diplomas and courses (e.g. BS, F.Sc., Matric). Add as many records as you need." tips={STEP_TIPS.education} />
      <datalist id="degree-options">
        {DEGREE_OPTIONS.map((d) => <option key={d} value={d} />)}
      </datalist>
      <EntryList
        items={cv.education}
        onChange={(v) => update('education', v)}
        create={emptyEducation}
        noun="education"
        addLabel="Add education"
        emptyText="Add your education records (e.g. BS, F.Sc., Matric)."
        summary={(e) => ({ title: [e.degree, e.institution].filter(Boolean).join(' · '), subtitle: [e.startYear, e.endYear].filter(Boolean).join(' – ') })}
        renderFields={(e, set) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input label="Degree / Qualification" required list="degree-options" value={e.degree} onChange={(x) => set('degree', x.target.value)} placeholder="Enter your degree (e.g. BS, F.Sc., Matric)" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DEGREE_OPTIONS.map((d) => (
                    <button key={d} type="button" onClick={() => set('degree', d)}
                      className={`chip text-xs ${e.degree === d ? 'border-cobalt-500 bg-cobalt-50 text-cobalt-700 dark:bg-cobalt-500/15 dark:text-cobalt-200' : 'border-ink-200 text-ink-600 hover:border-cobalt-300 dark:border-ink-600 dark:text-ink-300'}`}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <Input label="Field of study" className="sm:col-span-2" value={e.field} onChange={(x) => set('field', x.target.value)} placeholder="Enter your field of study" />
              <Input label="Institute / University / School" required className="sm:col-span-2" value={e.institution} onChange={(x) => set('institution', x.target.value)} placeholder="Enter your institute, university, or school name" />
              <Input label="Start year" {...YEAR} value={e.startYear} onChange={(x) => set('startYear', x.target.value)} placeholder="Enter start year" />
              <Input label="Graduation year" {...YEAR} value={e.endYear} onChange={(x) => set('endYear', x.target.value)} placeholder="Enter graduation year" />
              <Input label="Grade / CGPA / Marks" className="sm:col-span-2" value={e.grade} onChange={(x) => set('grade', x.target.value)} placeholder="Enter your grade, CGPA, or marks" />
            </div>
            <SmartTextarea label="Description" rows={3} value={e.description} onChange={(v) => set('description', v)} placeholder="Enter coursework, thesis, honours, or activities" />
          </>
        )}
      />
      <div className="mt-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">Quick add education</p>
        <div className="flex flex-wrap gap-1.5">
          {DEGREE_OPTIONS.map((d) => (
            <button key={d} type="button" onClick={() => quickAdd(d)} className="chip border-dashed border-ink-200 text-ink-600 hover:border-cobalt-400 hover:bg-cobalt-50 dark:border-ink-600 dark:text-ink-200 dark:hover:bg-cobalt-500/10">
              <Plus size={12} />{d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
