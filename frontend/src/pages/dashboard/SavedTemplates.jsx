import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import TemplateCard from '../../components/templates/TemplateCard';
import TemplatePreviewModal from '../../components/templates/TemplatePreviewModal';
import EmptyState from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/Feedback';
import { userService } from '../../services/userService';
import useSavedTemplates from '../../hooks/useSavedTemplates';
import usePremium from '../../hooks/usePremium';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { buildSampleCV } from '../../utils/sampleCV';

export default function SavedTemplates() {
  useDocumentTitle('Saved templates');
  const [templates, setTemplates] = useState(null);
  const [preview, setPreview] = useState(null);
  const saved = useSavedTemplates();
  const { isLocked, explainLocked } = usePremium();
  const navigate = useNavigate();
  const sample = useMemo(() => buildSampleCV(), []);

  useEffect(() => { userService.getSavedTemplates().then((r) => setTemplates(r.templates)).catch((e) => { toast.error(e.message); setTemplates([]); }); }, []);

  const unsave = async (t) => { await saved.toggle(t); setTemplates((list) => list.filter((x) => x._id !== t._id)); };
  const use = (t) => (isLocked(t) ? explainLocked(t) : navigate(`/categories?template=${t.slug}`));

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-extrabold">Saved templates</h1>
      <p className="mt-1 text-ink-500 dark:text-ink-300">Templates you’ve favourited with the ♥ button.</p>
      <div className="mt-6">
        {!templates ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><CardSkeleton count={4} className="h-96" /></div>
          : templates.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {templates.map((t) => <TemplateCard key={t._id} template={t} cv={sample} saved onToggleSave={unsave} onPreview={setPreview} onUse={use} locked={isLocked(t)} />)}
            </div>
          ) : <EmptyState title="No saved templates" message="Tap the heart on any template to keep it here for later." action={<Link to="/templates" className="btn-primary">Browse templates</Link>} />}
      </div>
      <TemplatePreviewModal template={preview} cv={sample} onClose={() => setPreview(null)} onUse={use} locked={preview && isLocked(preview)} />
    </div>
  );
}
