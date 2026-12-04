import { DEFAULT_ORDER, OPTIONAL_SECTIONS, SECTION_LABELS, SIDE_SECTIONS, mergeOrder } from '../utils/cvSchema';
import { isDark, withAlpha } from '../utils/format';

const has = (v) => Boolean(String(v ?? '').trim());
const anyEntry = (arr, keys) => (arr || []).some((e) => keys.some((k) => has(e?.[k])));

/** Whether a section has something to render. */
export const hasContent = (cv, key) => {
  switch (key) {
    case 'summary': return Object.values(cv.summary || {}).some(has);
    case 'experience': return anyEntry(cv.experience, ['jobTitle', 'company', 'responsibilities']);
    case 'education': return anyEntry(cv.education, ['degree', 'institution']);
    case 'skills': return ['technical', 'professional', 'soft'].some((g) => cv.skills?.[g]?.some((s) => has(s.name)));
    case 'projects': return anyEntry(cv.projects, ['name', 'description']);
    case 'certifications': return anyEntry(cv.certifications, ['name']);
    case 'languages': return anyEntry(cv.languages, ['name']);
    default: return anyEntry(cv.additional?.[key], ['title', 'role', 'name']);
  }
};

const FONT_STACKS = {
  Arial: 'Arial, Helvetica, sans-serif', Georgia: 'Georgia, "Times New Roman", serif',
  Lora: '"Lora", Georgia, serif', Merriweather: '"Merriweather", Georgia, serif', 'Playfair Display': '"Playfair Display", Georgia, serif',
  'EB Garamond': '"EB Garamond", Georgia, serif',
};
export const fontStack = (f) => FONT_STACKS[f] || `"${f}", "Inter", Arial, sans-serif`;

/** Merges template defaults with the user's customisation into concrete design values. */
export const resolveStyle = (template, c = {}) => {
  const d = template?.defaults || {};
  const layout = template?.layout || 'modern';
  const primary = c.primaryColor || d.primaryColor || '#2563eb';
  const bg = c.backgroundColor || d.backgroundColor || '#ffffff';
  const sidebar = c.sidebarColor || d.sidebarColor || primary;
  const templateColumns = template?.columns || 1;
  const forcedOne = layout === 'ats';
  const two = !forcedOne && (c.columns === 'two' || (c.columns !== 'one' && templateColumns === 2));
  const order = c.orderCustomized ? mergeOrder(c.sectionOrder) : mergeOrder(d.sectionOrder?.length ? d.sectionOrder : DEFAULT_ORDER);
  return {
    layout, primary, bg, sidebar,
    text: c.textColor || d.textColor || '#1f2937',
    heading: c.headingColor || d.headingColor || '#111827',
    sidebarText: isDark(sidebar) ? '#ffffff' : (c.headingColor || d.headingColor || '#111827'),
    font: c.fontFamily || d.fontFamily || 'Inter',
    fontSize: Number(c.fontSize || d.fontSize || 10),
    lineHeight: Number(c.lineHeight || 1.45),
    spacing: Number(c.sectionSpacing ?? 16),
    margin: Number(c.margin ?? 40),
    showPhoto: layout !== 'ats' && c.showPhoto !== false,
    showSkillLevels: c.showSkillLevels !== false,
    showIcons: layout !== 'ats' && c.showIcons !== false,
    sidebarPosition: d.sidebarPosition === 'right' ? 'right' : 'left',
    two, templateColumns, order,
    hidden: c.hiddenSections || [],
    titles: c.sectionTitles || {},
  };
};

/** Ordered list of section keys that will actually render. */
export const visibleSections = (cv, s) => s.order.filter((k) => {
  if (s.hidden.includes(k)) return false;
  if (OPTIONAL_SECTIONS.includes(k) && !(cv.enabledSections || []).includes(k)) return false;
  return hasContent(cv, k);
});

export const sectionTitle = (s, key) => s.titles[key] || SECTION_LABELS[key];

export const splitSections = (keys) => ({
  main: keys.filter((k) => !SIDE_SECTIONS.includes(k)),
  side: keys.filter((k) => SIDE_SECTIONS.includes(k)),
});

export const cssVars = (s) => ({
  '--cv-primary': s.primary,
  '--cv-primary-soft': withAlpha(s.primary, 0.12),
  '--cv-primary-line': withAlpha(s.primary, 0.35),
  '--cv-bg': s.bg,
  '--cv-text': s.text,
  '--cv-heading': s.heading,
  '--cv-side': s.sidebar,
  '--cv-side-text': s.sidebarText,
  '--cv-font': fontStack(s.font),
  '--cv-fs': `${s.fontSize}pt`,
  '--cv-lh': s.lineHeight,
  '--cv-gap': `${s.spacing}px`,
  '--cv-m': `${s.margin}px`,
});
