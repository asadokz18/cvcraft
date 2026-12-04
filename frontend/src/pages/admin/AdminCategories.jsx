import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, Table, toList } from '../../components/admin/AdminUI';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import CategoryIcon from '../../components/common/CategoryIcon';
import { Spinner } from '../../components/common/Feedback';
import { ColorInput, Input, Select, Textarea, Toggle } from '../../components/common/FormFields';
import { categoryService } from '../../services/catalogService';
import { useCatalog } from '../../context/CatalogContext';
import { useConfirm } from '../../context/ConfirmContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { ICON_NAMES } from '../../utils/iconMap';

const lines = (arr) => (arr || []).join('\n');

function CategoryEditor({ initial, onClose, onSaved }) {
  const { templates } = useCatalog();
  const c = initial || {};
  const [f, setF] = useState({
    name: c.name || '', description: c.description || '', icon: c.icon || 'Briefcase', color: c.color || '#3346d3', group: c.group || 'Business', isActive: c.isActive ?? true,
    technical: lines(c.skills?.technical), professional: lines(c.skills?.professional), soft: lines(c.skills?.soft),
    summaries: lines(c.summaries), objectives: lines(c.objectives), tips: lines(c.tips),
    projectTitle: c.projectConfig?.title || 'Projects', recommendedTemplates: c.recommendedTemplates || [],
    examples: JSON.stringify(c.experienceExamples || [], null, 2),
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    let experienceExamples;
    try { experienceExamples = JSON.parse(f.examples || '[]'); if (!Array.isArray(experienceExamples)) throw new Error(); } catch { toast.error('Experience examples must be a valid JSON array.'); return; }
    setSaving(true);
    const body = {
      name: f.name, description: f.description, icon: f.icon, color: f.color, group: f.group, isActive: f.isActive,
      skills: { technical: toList(f.technical), professional: toList(f.professional), soft: toList(f.soft) },
      summaries: toList(f.summaries, /\n/), objectives: toList(f.objectives, /\n/), tips: toList(f.tips, /\n/),
      recommendedTemplates: f.recommendedTemplates, experienceExamples,
      projectConfig: { ...(c.projectConfig || {}), title: f.projectTitle || 'Projects' },
    };
    try {
      if (c._id) await categoryService.update(c._id, body); else await categoryService.create(body);
      toast.success(c._id ? 'Category updated.' : 'Category created.');
      onSaved();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" required value={f.name} onChange={(e) => set('name', e.target.value)} maxLength={60} />
        <Input label="Group" value={f.group} onChange={(e) => set('group', e.target.value)} placeholder="Marketing, Development…" />
        <div className="flex items-end gap-2">
          <Select className="flex-1" label="Icon" value={f.icon} onChange={(e) => set('icon', e.target.value)} options={ICON_NAMES} />
          <span className="mb-1 grid h-10 w-10 place-items-center rounded-xl text-white" style={{ background: f.color }}><CategoryIcon name={f.icon} size={20} /></span>
        </div>
        <ColorInput label="Colour" value={f.color} onChange={(v) => set('color', v)} />
      </div>
      <Textarea label="Description" rows={2} value={f.description} onChange={(e) => set('description', e.target.value)} maxLength={400} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Textarea label="Technical skills" hint="One per line" rows={6} value={f.technical} onChange={(e) => set('technical', e.target.value)} />
        <Textarea label="Professional skills" rows={6} value={f.professional} onChange={(e) => set('professional', e.target.value)} />
        <Textarea label="Soft skills" rows={6} value={f.soft} onChange={(e) => set('soft', e.target.value)} />
      </div>
      <Textarea label="Summary suggestions" hint="One per line. Use [placeholders] instead of invented facts." rows={4} value={f.summaries} onChange={(e) => set('summaries', e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Textarea label="Career objective suggestions" rows={3} value={f.objectives} onChange={(e) => set('objectives', e.target.value)} />
        <Textarea label="Resume tips" rows={3} value={f.tips} onChange={(e) => set('tips', e.target.value)} />
      </div>
      <Input label="Projects section title" value={f.projectTitle} onChange={(e) => set('projectTitle', e.target.value)} placeholder="e.g. SEO Projects, Video Projects" />
      <Textarea label="Experience examples (JSON)" hint='[{ "title": "Role", "bullets": ["…"] }]' rows={5} className="font-mono" value={f.examples} onChange={(e) => set('examples', e.target.value)} />
      <div>
        <p className="label">Recommended templates</p>
        <div className="flex flex-wrap gap-1.5">
          {templates.map((t) => {
            const on = f.recommendedTemplates.includes(t.slug);
            return <button key={t.slug} type="button" onClick={() => set('recommendedTemplates', on ? f.recommendedTemplates.filter((x) => x !== t.slug) : [...f.recommendedTemplates, t.slug])} className={`chip ${on ? 'border-cobalt-500 bg-cobalt-500 text-white' : 'border-ink-200 text-ink-600 dark:border-ink-600 dark:text-ink-200'}`}>{t.name}</button>;
          })}
        </div>
      </div>
      <Toggle checked={f.isActive} onChange={(v) => set('isActive', v)} label="Active" description="Inactive categories are hidden from users" />
      <div className="flex justify-end gap-2 border-t border-ink-100 pt-4 dark:border-ink-700">
        <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={saving}>{saving && <Spinner size={15} />}{c._id ? 'Save changes' : 'Create category'}</button>
      </div>
    </form>
  );
}

export default function AdminCategories() {
  useDocumentTitle('Manage categories');
  const { reload } = useCatalog();
  const confirm = useConfirm();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const load = useCallback(() => categoryService.list({ all: true }).then((r) => setList(r.categories)).catch((e) => toast.error(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const refresh = () => { load(); reload(); };

  const remove = async (c) => {
    if (!(await confirm({ title: `Delete “${c.name}”?`, message: 'Categories used by CVs cannot be deleted — deactivate them instead.', confirmLabel: 'Delete', danger: true }))) return;
    try { await categoryService.remove(c._id); toast.success('Category deleted.'); refresh(); } catch (e) { toast.error(e.message); }
  };
  const toggle = async (c) => { try { await categoryService.update(c._id, { isActive: !c.isActive }); toast.success(c.isActive ? 'Deactivated.' : 'Activated.'); refresh(); } catch (e) { toast.error(e.message); } };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Categories" text="Professions, their skill suggestions, examples and recommended templates." action={<button type="button" className="btn-primary" onClick={() => setEditing({})}><Plus size={17} />Add category</button>} />
      <Table head={['Category', 'Group', 'Skills', 'Templates', 'Status', '']}>
        {!list ? <tr><td colSpan={6} className="p-8 text-center"><Spinner className="mx-auto" /></td></tr> : list.map((c) => (
          <tr key={c._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-900/40">
            <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: c.color }}><CategoryIcon name={c.icon} size={17} /></span><div className="min-w-0"><p className="font-bold">{c.name}</p><p className="max-w-xs truncate text-xs text-ink-400">{c.description}</p></div></div></td>
            <td className="px-4 py-3">{c.group}</td>
            <td className="px-4 py-3 tabular-nums">{(c.skills?.technical?.length || 0) + (c.skills?.professional?.length || 0) + (c.skills?.soft?.length || 0)}</td>
            <td className="px-4 py-3 tabular-nums">{c.recommendedTemplates?.length || 0}</td>
            <td className="px-4 py-3"><button type="button" onClick={() => toggle(c)}>{c.isActive ? <Badge tone="free">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</button></td>
            <td className="px-4 py-3 text-right">
              <button type="button" className="btn-ghost p-2" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`}><Pencil size={16} /></button>
              <button type="button" className="btn-ghost p-2 hover:text-red-600" onClick={() => remove(c)} aria-label={`Delete ${c.name}`}><Trash2 size={16} /></button>
            </td>
          </tr>
        ))}
      </Table>
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?._id ? `Edit “${editing.name}”` : 'Add category'} size="lg">
        {editing && <CategoryEditor initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
      </Modal>
    </div>
  );
}
