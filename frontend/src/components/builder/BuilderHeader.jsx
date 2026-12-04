import { Link } from 'react-router-dom';
import { AlertCircle, Check, ChevronDown, CloudOff, Copy, Download, Eye, FileText, HardDrive, LayoutDashboard, LayoutTemplate, Loader2, Printer, Save, ScanLine } from 'lucide-react';
import { LogoMark } from '../common/Logo';
import Dropdown from '../common/Dropdown';
import ThemeToggle from '../layout/ThemeToggle';
import { timeAgo } from '../../utils/format';

const STATUS = {
  saving: { icon: Loader2, text: 'Saving…', cls: 'text-ink-400', spin: true },
  saved: { icon: Check, text: 'Saved', cls: 'text-mint' },
  local: { icon: HardDrive, text: 'Saved in this browser', cls: 'text-ink-400' },
  dirty: { icon: Loader2, text: 'Unsaved changes', cls: 'text-amber-600' },
  unsaved: { icon: CloudOff, text: 'Not saved to your account', cls: 'text-amber-600' },
  error: { icon: AlertCircle, text: 'Save failed – retrying on next change', cls: 'text-red-600' },
  idle: null,
};

export function SaveStatus({ status, lastSaved }) {
  const st = STATUS[status];
  if (!st) return null;
  return (
    <span className={`flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${st.cls}`} aria-live="polite">
      <st.icon size={14} className={st.spin ? 'animate-spin' : ''} />{st.text}{status === 'saved' && lastSaved ? <span className="hidden text-ink-400 xl:inline">· {timeAgo(lastSaved)}</span> : null}
    </span>
  );
}

function Ring({ value }) {
  const r = 15; const c = 2 * Math.PI * r;
  return (
    <span className="relative grid h-10 w-10 place-items-center" title={`CV ${value}% complete`}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90"><circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" className="stroke-ink-100 dark:stroke-ink-700" /><circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" strokeLinecap="round" stroke={value >= 80 ? '#0F9D7A' : value >= 40 ? '#E8B800' : '#3346D3'} strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} style={{ transition: 'stroke-dashoffset .5s' }} /></svg>
      <span className="text-[10px] font-extrabold tabular-nums">{value}%</span>
    </span>
  );
}

export default function BuilderHeader({ title, onTitle, status, lastSaved, completion, busy, isAuthenticated, canDuplicate, onSave, onPreview, onDownload, onDownloadAts, onPrint, onDuplicate, onChangeTemplate, onDashboard }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-ink-100 bg-white px-3 dark:border-ink-800 dark:bg-ink-900 sm:gap-3 sm:px-4">
      <Link to={isAuthenticated ? '/dashboard' : '/'} aria-label="Back" className="shrink-0"><LogoMark size={34} /></Link>
      <div className="min-w-0 flex-1">
        <input value={title} onChange={(e) => onTitle(e.target.value.slice(0, 100))} className="w-full max-w-xs truncate rounded-md bg-transparent px-1 py-0.5 text-sm font-bold outline-none hover:bg-ink-50 focus:bg-ink-50 dark:hover:bg-ink-800 dark:focus:bg-ink-800" aria-label="CV name" placeholder="Untitled CV" />
        <div className="px-1"><SaveStatus status={status} lastSaved={lastSaved} /></div>
      </div>
      <div className="hidden md:block"><Ring value={completion} /></div>
      <ThemeToggle className="hidden sm:inline-flex" />
      <button type="button" onClick={onPreview} className="btn-ghost hidden lg:inline-flex" title="Preview full CV"><Eye size={17} />Preview</button>
      <Dropdown
        trigger={({ toggle, open }) => (
          <button type="button" onClick={toggle} className="btn-outline px-3" aria-expanded={open} disabled={Boolean(busy)}>
            {busy ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />}<span className="hidden sm:inline">Download</span><ChevronDown size={14} />
          </button>
        )}
        items={[
          { label: 'Download PDF', hint: 'Exactly like the preview, A4', icon: FileText, onClick: onDownload },
          { label: 'ATS-friendly PDF', hint: 'Plain text, single column', icon: ScanLine, onClick: onDownloadAts },
          { label: 'Print CV', hint: 'Or “Save as PDF” in the dialog', icon: Printer, onClick: onPrint },
        ]}
      />
      <button type="button" onClick={onSave} className="btn-primary px-3 sm:px-4" disabled={status === 'saving'}><Save size={17} /><span className="hidden sm:inline">Save</span></button>
      <Dropdown
        trigger={({ toggle, open }) => <button type="button" onClick={toggle} className="btn-ghost px-2" aria-label="More actions" aria-expanded={open}><ChevronDown size={18} /></button>}
        items={[
          { label: 'Preview full CV', icon: Eye, onClick: onPreview },
          { label: 'Change template', icon: LayoutTemplate, onClick: onChangeTemplate },
          { label: 'Duplicate CV', icon: Copy, onClick: onDuplicate, disabled: !canDuplicate, hint: canDuplicate ? undefined : 'Save to your account first' },
          isAuthenticated && { label: 'Go to dashboard', icon: LayoutDashboard, onClick: onDashboard },
        ]}
      />
    </header>
  );
}
