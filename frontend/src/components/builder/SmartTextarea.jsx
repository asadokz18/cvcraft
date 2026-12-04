import { useEffect, useState } from 'react';
import { SpellCheck2, Wand } from 'lucide-react';
import { Textarea } from '../common/FormFields';
import { applyFix, checkText } from '../../utils/writingAssistant';

const TONE = { spelling: 'text-red-600', grammar: 'text-amber-600', placeholder: 'text-cobalt-600', style: 'text-ink-500 dark:text-ink-300', length: 'text-ink-500 dark:text-ink-300' };

/** Textarea with live spelling/grammar/style hints and one-click fixes. */
export default function SmartTextarea({ value = '', onChange, maxLength = 3000, recommended, ...props }) {
  const [issues, setIssues] = useState([]);
  useEffect(() => {
    const t = setTimeout(() => setIssues(checkText(value)), 500);
    return () => clearTimeout(t);
  }, [value]);
  const len = value.length;
  return (
    <Textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      maxLength={maxLength}
      {...props}
      footer={(
        <div className="mt-1.5 space-y-1">
          {issues.slice(0, 4).map((i, idx) => (
            <p key={idx} className={`flex items-start gap-1.5 text-xs font-medium ${TONE[i.type]}`}>
              <SpellCheck2 size={13} className="mt-0.5 shrink-0" />
              <span className="flex-1">{i.message}</span>
              {i.replace !== undefined && <button type="button" onClick={() => onChange(applyFix(value, i))} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-ink-50 px-1.5 py-0.5 font-bold text-ink-700 hover:bg-ink-100 dark:bg-ink-700 dark:text-ink-100"><Wand size={11} />Fix</button>}
            </p>
          ))}
          <p className="text-right text-[11px] text-ink-400">
            {recommended && <span className={len >= recommended[0] && len <= recommended[1] ? 'text-mint' : ''}>Recommended {recommended[0]}–{recommended[1]} chars · </span>}
            {len}/{maxLength}
          </p>
        </div>
      )}
    />
  );
}
