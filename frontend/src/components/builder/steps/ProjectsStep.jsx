import EntryList from '../EntryList';
import SmartTextarea from '../SmartTextarea';
import StepHeader from '../StepHeader';
import ImagePicker from '../ImagePicker';
import { STEP_TIPS } from '../tips';
import { Input } from '../../common/FormFields';
import { useBuilder } from '../../../context/BuilderContext';
import { emptyProject } from '../../../utils/cvSchema';
import { cleanUrl } from '../../../utils/format';

const DEFAULT_CONFIG = { title: 'Projects', singular: 'Project', nameLabel: 'Project name', techLabel: 'Technologies used', urlLabel: 'Project URL', showGithub: true, showImage: true, metricLabel: '', descriptionPlaceholder: 'Enter project description, your role, and the result' };

/** Projects / portfolio – labels and fields adapt to the selected profession. */
export default function ProjectsStep() {
  const { cv, update, category } = useBuilder();
  const c = { ...DEFAULT_CONFIG, ...(category?.projectConfig || {}) };
  return (
    <div>
      <StepHeader title={c.title} text={`Showcase your best work${category ? ` as a ${category.name}` : ''}. Add links so recruiters can see it.`} tips={STEP_TIPS.projects} />
      <EntryList
        items={cv.projects}
        onChange={(v) => update('projects', v)}
        create={emptyProject}
        noun={c.singular.toLowerCase()}
        addLabel={`Add ${c.singular.toLowerCase()}`}
        emptyText={`No ${c.title.toLowerCase()} yet — they're optional but help you stand out.`}
        summary={(p) => ({ title: p.name, subtitle: [p.technologies, cleanUrl(p.url)].filter(Boolean).join(' · ') })}
        renderFields={(p, set) => (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={c.nameLabel} required value={p.name} onChange={(x) => set('name', x.target.value)} placeholder={`Enter ${c.nameLabel.toLowerCase()}`} />
              <Input label={c.techLabel} value={p.technologies} onChange={(x) => set('technologies', x.target.value)} placeholder={`Enter ${c.techLabel.toLowerCase()} (comma separated)`} />
              <Input label={c.urlLabel} value={p.url} onChange={(x) => set('url', x.target.value)} placeholder={`Enter ${c.urlLabel.toLowerCase()}`} />
              {c.showGithub && <Input label="GitHub URL" value={p.github} onChange={(x) => set('github', x.target.value)} placeholder="Enter GitHub repository URL" />}
              {c.metricLabel && <Input label={c.metricLabel} className="sm:col-span-2" value={p.metric} onChange={(x) => set('metric', x.target.value)} placeholder="Enter measurable results" />}
            </div>
            <SmartTextarea label="Description" rows={4} value={p.description} onChange={(v) => set('description', v)} placeholder={c.descriptionPlaceholder} />
            {c.showImage && <ImagePicker type="project" label="Project image (optional)" round={false} value={p.image} onChange={(v) => set('image', v)} />}
          </>
        )}
      />
    </div>
  );
}
