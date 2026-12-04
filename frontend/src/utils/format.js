const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2023-04" -> "Apr 2023", "2023" -> "2023" */
export const formatMonth = (value) => {
  if (!value) return '';
  const m = /^(\d{4})-(\d{2})/.exec(value);
  if (m) return `${MONTHS[Number(m[2]) - 1] || ''} ${m[1]}`.trim();
  return String(value);
};

export const formatRange = (start, end, current) => {
  const s = formatMonth(start);
  const e = current ? 'Present' : formatMonth(end);
  if (s && e) return `${s} – ${e}`;
  return s || e || '';
};

/** Splits a textarea into bullet lines, removing leading bullet characters. */
export const toLines = (text) => String(text || '').split('\n').map((l) => l.replace(/^\s*[-•*▪●]\s*/, '').trim()).filter(Boolean);

export const cleanUrl = (url) => String(url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
export const hrefOf = (url) => (!url ? '' : /^(https?:|mailto:|tel:)/i.test(url) ? url : `https://${url}`);

export const timeAgo = (date) => {
  const d = new Date(date);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)} d ago`;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

export const safeFileName = (name) => (String(name || 'CV').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().replace(/\s+/g, '_') || 'CV');

/** Relative luminance check, used to pick readable text on coloured backgrounds. */
export const isDark = (hex) => {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.4;
};

export const withAlpha = (hex, alpha) => {
  const h = String(hex || '#000000').replace('#', '');
  if (h.length !== 6) return hex;
  return `#${h}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
};
