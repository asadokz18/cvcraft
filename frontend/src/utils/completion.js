import { OPTIONAL_SECTIONS } from './cvSchema';

const filled = (v) => Boolean(String(v ?? '').trim());

/** Status of each builder step: 'complete' | 'partial' | 'empty' */
export const sectionStatus = (cv) => {
  const p = cv.personal || {};
  const coreP = ['fullName', 'title', 'email', 'phone'].filter((k) => filled(p[k])).length;
  const skillCount = ['technical', 'professional', 'soft'].reduce((n, k) => n + (cv.skills?.[k]?.length || 0), 0);
  const status = (ok, some) => (ok ? 'complete' : some ? 'partial' : 'empty');
  const optionalCount = (cv.enabledSections || []).filter((k) => OPTIONAL_SECTIONS.includes(k) && cv.additional?.[k]?.length).length;
  return {
    personal: status(coreP === 4 && (filled(p.city) || filled(p.country)), coreP > 0),
    summary: status(String(cv.summary?.professionalSummary || '').trim().length >= 80, Object.values(cv.summary || {}).some(filled)),
    experience: status(cv.experience?.some((e) => filled(e.jobTitle) && filled(e.company) && filled(e.startDate)), cv.experience?.length > 0),
    education: status(cv.education?.some((e) => filled(e.degree) && filled(e.institution)), cv.education?.length > 0),
    skills: status(skillCount >= 6, skillCount > 0),
    projects: status(cv.projects?.some((x) => filled(x.name) && filled(x.description)), cv.projects?.length > 0),
    certifications: status(cv.certifications?.some((x) => filled(x.name)), cv.certifications?.length > 0),
    languages: status(cv.languages?.some((x) => filled(x.name)), cv.languages?.length > 0),
    additional: status(optionalCount > 0, (cv.enabledSections || []).length > 0),
  };
};

const WEIGHTS = { personal: 22, summary: 15, experience: 20, education: 13, skills: 15, projects: 6, certifications: 3, languages: 4, additional: 2 };

/** Weighted resume completion percentage (0–100). */
export const completionPercent = (cv) => {
  const st = sectionStatus(cv);
  const score = Object.entries(WEIGHTS).reduce((sum, [k, w]) => sum + (st[k] === 'complete' ? w : st[k] === 'partial' ? w / 2 : 0), 0);
  return Math.min(100, Math.round(score));
};
