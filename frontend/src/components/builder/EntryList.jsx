import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, Plus, Trash2 } from 'lucide-react';
import SortableList from '../common/SortableList';
import { useConfirm } from '../../context/ConfirmContext';
import { uid } from '../../utils/cvSchema';
import { Input } from '../common/FormFields';
import SmartTextarea from './SmartTextarea';

/**
 * Generic editor for repeatable CV entries (experience, education, projects…):
 * add, edit (collapsible cards), duplicate, delete with confirmation and drag-and-drop reorder.
 */
export default function EntryList({ items, onChange, create, summary, renderFields, addLabel = 'Add entry', emptyText, noun = 'entry' }) {
  const [openId, setOpenId] = useState(items[items.length - 1]?.id ?? null);
  const prevIdsRef = useRef(new Set(items.map((i) => i.id)));
  const confirm = useConfirm();

  useEffect(() => {
    const added = items.find((i) => !prevIdsRef.current.has(i.id));
    if (added) setOpenId(added.id);
    prevIdsRef.current = new Set(items.map((i) => i.id));
  }, [items]);

  const add = () => { const item = create(); onChange([...items, item]); setOpenId(item.id); };
  const setItem = (id, key, value) => onChange(items.map((it) => (it.id === id ? { ...it, [key]: value } : it)));
  const duplicate = (item) => {
    const copy = { ...item, id: uid() };
    const idx = items.findIndex((i) => i.id === item.id);
    onChange([...items.slice(0, idx + 1), copy, ...items.slice(idx + 1)]);
    setOpenId(copy.id);
  };
  const remove = async (item) => {
    const { title } = summary(item);
    if (await confirm({ title: `Delete this ${noun}?`, message: title ? `“${title}” will be removed from your CV.` : undefined, confirmLabel: 'Delete', danger: true })) {
      onChange(items.filter((i) => i.id !== item.id));
    }
  };

  return (
    <div>
      {!items.length && emptyText && <p className="mb-3 rounded-xl border border-dashed border-ink-200 p-4 text-center text-sm text-ink-400 dark:border-ink-700">{emptyText}</p>}
      <SortableList
        items={items}
        onReorder={onChange}
        renderItem={(item, handle) => {
          const open = openId === item.id;
          const { title, subtitle } = summary(item);
          return (
            <div className={`rounded-2xl border bg-white transition dark:bg-ink-800 ${open ? 'border-cobalt-200 shadow-card dark:border-cobalt-500/40' : 'border-ink-100 dark:border-ink-700'}`}>
              <div className="flex items-center gap-1 py-2 pl-2 pr-2">
                {handle}
                <button type="button" onClick={() => setOpenId(open ? null : item.id)} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-left" aria-expanded={open}>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-bold ${title ? '' : 'text-ink-400'}`}>{title || `New ${noun}`}</span>
                    {subtitle && <span className="block truncate text-xs text-ink-400">{subtitle}</span>}
                  </span>
                  <ChevronDown size={17} className={`shrink-0 text-ink-400 transition ${open ? 'rotate-180' : ''}`} />
                </button>
                <button type="button" onClick={() => duplicate(item)} className="btn-ghost p-2" title="Duplicate" aria-label={`Duplicate ${noun}`}><Copy size={15} /></button>
                <button type="button" onClick={() => remove(item)} className="btn-ghost p-2 hover:text-red-600" title="Delete" aria-label={`Delete ${noun}`}><Trash2 size={15} /></button>
              </div>
              {open && <div className="space-y-4 border-t border-ink-100 p-4 dark:border-ink-700">{renderFields(item, (key, value) => setItem(item.id, key, value))}</div>}
            </div>
          );
        }}
      />
      <button type="button" onClick={add} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 py-3 text-sm font-bold text-cobalt-600 transition hover:border-cobalt-300 hover:bg-cobalt-50 dark:border-ink-700 dark:text-cobalt-300 dark:hover:bg-cobalt-500/10">
        <Plus size={17} />{addLabel}
      </button>
    </div>
  );
}

/** Renders inputs from a field config list ([{ key, label, type, required, placeholder }]). */
export function ConfigFields({ fields, item, set }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (f.type === 'textarea'
        ? <SmartTextarea key={f.key} className="sm:col-span-2" label={f.label} value={item[f.key] || ''} onChange={(v) => set(f.key, v)} rows={3} placeholder={f.placeholder} />
        : <Input key={f.key} label={f.label} required={f.required} type={f.type || 'text'} value={item[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} className={f.full ? 'sm:col-span-2' : ''} />))}
    </div>
  );
}
