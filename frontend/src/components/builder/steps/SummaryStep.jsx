import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import SmartTextarea from '../SmartTextarea';
import SuggestionList from '../SuggestionList';
import StepHeader from '../StepHeader';
import { STEP_TIPS } from '../tips';
import { Spinner } from '../../common/Feedback';
import { useBuilder } from '../../../context/BuilderContext';
import { useCatalog } from '../../../context/CatalogContext';
import { aiService } from '../../../services/miscService';

const FIELDS = [
  { key: 'professionalSummary', kind: 'summary', label: 'Professional summary', rows: 6, rec: [250, 650], placeholder: 'Enter your professional summary' },
  { key: 'careerObjective', kind: 'objective', label: 'Career objective', rows: 3, rec: [100, 300], placeholder: 'Enter your career objective' },
  { key: 'introduction', kind: 'introduction', label: 'Short introduction / headline', rows: 2, rec: [40, 160], placeholder: 'Enter a short introduction or headline' },
];

export default function SummaryStep() {
  const { cv, update, category } = useBuilder();
  const { settings } = useCatalog();
  const [ai, setAi] = useState({}); // { [key]: { loading, items, note } }

  const suggest = async (f) => {
    setAi((s) => ({ ...s, [f.key]: { loading: true } }));
    try {
      const res = await aiService.suggest({ kind: f.kind, category: cv.category, personal: { title: cv.personal.title }, experience: cv.experience, education: cv.education, skills: { technical: cv.skills.technical.map((x) => x.name), professional: cv.skills.professional.map((x) => x.name), soft: cv.skills.soft.map((x) => x.name) } });
      setAi((s) => ({ ...s, [f.key]: { items: res.suggestions, note: res.note, source: res.source } }));
    } catch (err) {
      toast.error(err.message);
      setAi((s) => ({ ...s, [f.key]: null }));
    }
  };

  const library = { professionalSummary: category?.summaries, careerObjective: category?.objectives, introduction: [] };

  return (
    <div>
      <StepHeader title="Professional summary" text="Introduce yourself. Suggestions are starting points — replace every [placeholder] with your real details." tips={[...STEP_TIPS.summary, ...(category?.tips || []).slice(0, 1)]} />
      <div className="space-y-6">
        {FIELDS.map((f) => (
          <div key={f.key} className="space-y-3">
            <SmartTextarea label={f.label} rows={f.rows} value={cv.summary[f.key] || ''} onChange={(v) => update(`summary.${f.key}`, v)} placeholder={f.placeholder} recommended={f.rec} maxLength={1500} />
            <div className="flex flex-wrap gap-2">
              {settings.aiSuggestionsEnabled && (
                <button type="button" className="btn-outline px-3 py-1.5 text-xs" onClick={() => suggest(f)} disabled={ai[f.key]?.loading}>
                  {ai[f.key]?.loading ? <Spinner size={13} /> : <Sparkles size={13} className="text-cobalt-500" />}Suggest from my details
                </button>
              )}
            </div>
            {ai[f.key]?.items && (
              <div>
                <SuggestionList title={ai[f.key].source === 'ai' ? 'AI suggestions' : 'Suggestions from your details'} items={ai[f.key].items} onUse={(t) => update(`summary.${f.key}`, t)} />
                <p className="mt-1.5 text-[11px] text-ink-400">{ai[f.key].note}</p>
              </div>
            )}
            {library[f.key]?.length > 0 && <SuggestionList title={`Examples for ${category.name}`} items={library[f.key]} onUse={(t) => update(`summary.${f.key}`, t)} />}
          </div>
        ))}
      </div>
    </div>
  );
}
