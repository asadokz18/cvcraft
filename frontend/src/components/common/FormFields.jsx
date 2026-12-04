import { forwardRef, useId } from 'react';

const Wrapper = ({ id, label, error, hint, required, children, className = '' }) => (
  <div className={className}>
    {label && <label htmlFor={id} className="label">{label}{required && <span className="text-red-500"> *</span>}</label>}
    {children}
    {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-ink-400">{hint}</p> : null}
  </div>
);

/** Text input compatible with both controlled usage and react-hook-form `register`. */
export const Input = forwardRef(({ label, error, hint, className, required, icon: Icon, ...props }, ref) => {
  const id = useId();
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        {Icon && <Icon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />}
        <input id={id} ref={ref} className={`field ${Icon ? 'pl-9' : ''} ${error ? 'field-error' : ''}`} aria-invalid={Boolean(error)} {...props} />
      </div>
    </Wrapper>
  );
});

export const Textarea = forwardRef(({ label, error, hint, className, required, rows = 4, footer, ...props }, ref) => {
  const id = useId();
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea id={id} ref={ref} rows={rows} spellCheck className={`field resize-y leading-relaxed ${error ? 'field-error' : ''}`} {...props} />
      {footer}
    </Wrapper>
  );
});

export const Select = forwardRef(({ label, error, hint, className, options = [], required, placeholder, ...props }, ref) => {
  const id = useId();
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} required={required} className={className}>
      <select id={id} ref={ref} className={`field ${error ? 'field-error' : ''}`} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    </Wrapper>
  );
});

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label className={`flex cursor-pointer items-start justify-between gap-4 ${disabled ? 'opacity-50' : ''}`}>
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="block text-xs text-ink-400">{description}</span>}
      </span>
      <button
        type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-cobalt-500' : 'bg-ink-200 dark:bg-ink-600'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

export function ColorInput({ label, value, onChange }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 px-3 py-2 dark:border-ink-700">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex items-center gap-2">
        <input value={value} onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && onChange(e.target.value)} className="w-20 rounded-md border border-ink-200 bg-transparent px-1.5 py-1 font-mono text-xs uppercase dark:border-ink-600" aria-label={`${label} hex`} />
        <input id={id} type="color" value={value?.length === 7 ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
      </div>
    </div>
  );
}

export function RangeInput({ label, value, min, max, step = 1, unit = '', onChange }) {
  const id = useId();
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <span className="rounded-md bg-ink-50 px-2 py-0.5 font-mono text-xs dark:bg-ink-700">{value}{unit}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-cobalt-500" />
    </div>
  );
}
