import { useCallback, useEffect, useMemo, useState } from 'react';
import { Crown, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/admin/AdminUI';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import ScaledCV from '../../components/templates/ScaledCV';
import { CardSkeleton, Spinner } from '../../components/common/Feedback';
import { ColorInput, Input, Select, Textarea, Toggle } from '../../components/common/FormFields';
import { adminService } from '../../services/adminService';
import { templateService } from '../../services/catalogService';
import { useCatalog } from '../../context/CatalogContext';
import { useConfirm } from '../../context/ConfirmContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { LAYOUT_LABELS } from '../../templates';
import { FONT_OPTIONS } from '../../utils/cvSchema';
import { buildSampleCV } from '../../utils/sampleCV';

const BLANK = {
  name: '', description: '', style: 'Modern', layout: 'modern', columns: 1, categories: [], isPremium: false, isActive: true, isAtsFriendly: false, isFeatured: false,
  defaults: { primaryColor: '#2563eb', backgroundColor: '#ffffff', textColor: '#1f2937', headingColor: '#111827', sidebarColor: '', fontFamily: 'Inter', fontSize: 10, sidebarPosition: 'left' },
};

/** Add / edit a template with a live preview. New templates reuse one of the 13 layout renderers. */
function TemplateEditor({ initial, onClose, onSaved }) {
  const { categories } = useCatalog();
  const [t, setT] = useState(() => ({ ...BLANK, ...initial, defaults: { ...BLANK.defaults, ...(initial?.defaults || {}) } }));
  const [saving, setSaving] = useState(false);
  const sample = useMemo(() => buildSampleCV(), []);
  const set = (k, v) => setT((p) => ({ ...p, [k]: v }));
  const setD = (k, v) => setT((p) => ({ ...p, defaults: { ...p.defaults, [k]: v } }));

  const save = async (e) => {
    e.preventDefault();
    if (t.name.trim().length < 2) { toast.error('Template name is required.'); return; }
    setSaving(true);
    const body = { name: t.name, description: t.description, style: t.style, layout: t.layout, columns: Number(t.columns), categories: t.categories, isPremium: t.isPremium, isActive: t.isActive, isAtsFriendly: t.isAtsFriendly, isFeatured: t.isFeatured, defaults: { ...t.defaults, fontSize: Number(t.defaults.fontSize) } };
    try {
      if (initial?._id) await templateService.update(initial._id, body); else await templateService.create(body);
      toast.success(initial?._id ? 'Template updated.' : 'Template created.');
      onSaved();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="grid lg:grid-cols-[1fr_320px]">
      <div className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" required value={t.name} onChange={(e) => set('name', e.target.value)} maxLength={60} />
          <Input label="Design style (filter label)" value={t.style} onChange={(e) => set('style', e.target.value)} maxLength={40} placeholder="Modern, Classic, Creative…" />
          <Select label="Layout renderer" value={t.layout} onChange={(e) => set('layout', e.target.value)} options={Object.entries(LAYOUT_LABELS).map(([value, label]) => ({ value, label: `${label} (${value})` }))} />
          <Select label="Default columns" value={t.columns} onChange={(e) => set('columns', Number(e.target.value))} options={[{ value: 1, label: 'One column' }, { value: 2, label: 'Two columns' }]} />
        </div>
        <Textarea label="Description" rows={2} value={t.description} onChange={(e) => set('description', e.target.value)} maxLength={300} />
        <div className="grid gap-2 sm:grid-cols-2">
          <ColorInput label="Primary" value={t.defaults.primaryColor} onChange={(v) => setD('primaryColor', v)} />
          <ColorInput label="Background" value={t.defaults.backgroundColor} onChange={(v) => setD('backgroundColor', v)} />
          <ColorInput label="Text" value={t.defaults.textColor} onChange={(v) => setD('textColor', v)} />
          <ColorInput label="Headings" value={t.defaults.headingColor} onChange={(v) => setD('headingColor', v)} />
          <ColorInput label="Sidebar / header" value={t.defaults.sidebarColor || t.defaults.primaryColor} onChange={(v) => setD('sidebarColor', v)} />
          <Select label="Sidebar position" value={t.defaults.sidebarPosition} onChange={(e) => setD('sidebarPosition', e.target.value)} options={['left', 'right']} />
          <Select label="Font" value={t.defaults.fontFamily} onChange={(e) => setD('fontFamily', e.target.value)} options={FONT_OPTIONS} />
          <Input label="Font size (pt)" type="number" min={8} max={13} step={0.5} value={t.defaults.fontSize} onChange={(e) => setD('fontSize', e.target.value)} />
        </div>
        <div>
          <p className="label">Suitable professions <span className="font-normal text-ink-400">(none selected = all)</span></p>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => {
              const on = t.categories.includes(c.slug);
              return <button key={c.slug} type="button" onClick={() => set('categories', on ? t.categories.filter((x) => x !== c.slug) : [...t.categories, c.slug])} className={`chip ${on ? 'border-cobalt-500 bg-cobalt-500 text-white' : 'border-ink-200 text-ink-600 dark:border-ink-600 dark:text-ink-200'}`}>{c.name}</button>;
            })}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle checked={t.isPremium} onChange={(v) => set('isPremium', v)} label="Premium" description="Locked for free users when monetisation is on" />
          <Toggle checked={t.isActive} onChange={(v) => set('isActive', v)} label="Active" description="Visible to users" />
          <Toggle checked={t.isAtsFriendly} onChange={(v) => set('isAtsFriendly', v)} label="ATS-friendly" />
          <Toggle checked={t.isFeatured} onChange={(v) => set('isFeatured', v)} label="Featured on home page" />
        </div>
        <div className="flex justify-end gap-2 border-t border-ink-100 pt-4 dark:border-ink-700">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving && <Spinner size={15} />}{initial?._id ? 'Save changes' : 'Create template'}</button>
        </div>
      </div>
      <aside className="border-t border-ink-100 bg-ink-100 p-4 dark:border-ink-700 dark:bg-ink-900 lg:border-l lg:border-t-0">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-400">Live preview</p>
        <ScaledCV cv={sample} template={t} className="rounded-md shadow-card" />
      </aside>
    </form>
  );
}

export default function AdminTemplates() {
  useDocumentTitle('Manage templates');
  const { reload } = useCatalog();
  const confirm = useConfirm();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null); // null | {} (new) | template
  const sample = useMemo(() => buildSampleCV(), []);

  const load = useCallback(() => adminService.templates().then((r) => setList(r.templates)).catch((e) => toast.error(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const refresh = () => { load(); reload(); };

  const quick = async (t, body, msg) => {
    try { await templateService.update(t._id, body); toast.success(msg); refresh(); } catch (e) { toast.error(e.message); }
  };
  const remove = async (t) => {
    if (!(await confirm({ title: `Delete “${t.name}”?`, message: 'CVs using it will be moved to another template automatically. Consider deactivating instead.', confirmLabel: 'Delete', danger: true }))) return;
    try { const r = await templateService.remove(t._id); toast.success(`Template deleted${r.movedCVs ? ` · ${r.movedCVs} CV(s) moved` : ''}.`); refresh(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Templates" text="Add, edit, delete templates and manage premium access." action={<button type="button" className="btn-primary" onClick={() => setEditing({})}><Plus size={17} />Add new template</button>} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {!list ? <CardSkeleton count={8} className="h-96" /> : list.map((t) => (
          <article key={t._id} className={`card overflow-hidden ${t.isActive ? '' : 'opacity-60'}`}>
            <div className="bg-ink-50 p-3 dark:bg-ink-900"><ScaledCV cv={sample} template={t} className="rounded-md shadow-card" /></div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{t.name}</h3><span className="text-xs text-ink-400">{t.usageCount} uses</span></div>
              <p className="text-xs text-ink-400">{t.style} · {LAYOUT_LABELS[t.layout]}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {t.isPremium ? <Badge tone="premium"><Crown size={10} />Premium</Badge> : <Badge tone="free">Free</Badge>}
                {t.isAtsFriendly && <Badge tone="ats">ATS</Badge>}{t.isFeatured && <Badge tone="info">Featured</Badge>}{!t.isActive && <Badge tone="danger">Inactive</Badge>}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button type="button" className="btn-outline px-2.5 py-1.5 text-xs" onClick={() => setEditing(t)}><Pencil size={13} />Edit</button>
                <button type="button" className="btn-outline px-2.5 py-1.5 text-xs" onClick={() => quick(t, { isPremium: !t.isPremium }, t.isPremium ? 'Now free.' : 'Now premium.')}><Crown size={13} />{t.isPremium ? 'Make free' : 'Make premium'}</button>
                <button type="button" className="btn-outline px-2.5 py-1.5 text-xs" onClick={() => quick(t, { isActive: !t.isActive }, t.isActive ? 'Template deactivated.' : 'Template activated.')}>{t.isActive ? 'Deactivate' : 'Activate'}</button>
                <button type="button" className="btn-ghost px-2 py-1.5 text-xs hover:text-red-600" onClick={() => remove(t)} aria-label={`Delete ${t.name}`}><Trash2 size={14} /></button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? `Edit “${editing.name}”` : 'Add new template'} size="full">
        {editing && <TemplateEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
      </Modal>
    </div>
  );
}
