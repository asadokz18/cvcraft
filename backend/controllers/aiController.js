import Category from '../models/Category.js';
import Settings from '../models/Settings.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/helper.js';

const monthsBetween = (start, end) => {
  const s = new Date(start);
  const e = end ? new Date(end) : new Date();
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  return Math.max(0, (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()));
};

/** Extracts only facts the user actually entered – nothing is invented. */
const collectFacts = (body) => {
  const personal = body.personal || {};
  const experience = Array.isArray(body.experience) ? body.experience.slice(0, 10) : [];
  const education = Array.isArray(body.education) ? body.education.slice(0, 5) : [];
  const skills = body.skills || {};
  const allSkills = [...(skills.technical || []), ...(skills.professional || [])].map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean);
  const months = experience.reduce((sum, e) => sum + monthsBetween(e.startDate, e.current ? null : e.endDate), 0);
  return {
    title: String(personal.title || '').slice(0, 80),
    years: Math.floor(months / 12),
    roles: experience.map((e) => [e.jobTitle, e.company].filter(Boolean).join(' at ')).filter(Boolean).slice(0, 4),
    achievements: experience.flatMap((e) => String(e.achievements || '').split('\n')).map((s) => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean).slice(0, 3),
    skills: allSkills.slice(0, 8),
    soft: (skills.soft || []).map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean).slice(0, 3),
    education: education.map((e) => [e.degree, e.field && `in ${e.field}`, e.institution && `from ${e.institution}`].filter(Boolean).join(' ')).filter(Boolean)[0] || '',
  };
};

const listText = (arr) => (arr.length <= 1 ? arr.join('') : `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`);

/** Deterministic, fact-based fallback used when no AI provider key is configured. */
const ruleBasedSuggestions = (facts, categoryName, kind) => {
  const role = facts.title || categoryName || 'professional';
  const exp = facts.years >= 1 ? `with ${facts.years}+ year${facts.years > 1 ? 's' : ''} of experience` : '';
  const sk = facts.skills.length ? `skilled in ${listText(facts.skills.slice(0, 5))}` : '';
  const soft = facts.soft.length ? `Known for ${listText(facts.soft.map((s) => s.toLowerCase()))}.` : '';
  const edu = facts.education ? `Holds a ${facts.education}.` : '';
  const roleHistory = facts.roles.length ? `Experience includes roles as ${listText(facts.roles.slice(0, 2))}.` : '';
  const ach = facts.achievements[0] ? `Notable achievement: ${facts.achievements[0].replace(/\.$/, '')}.` : '';

  if (kind === 'objective') {
    return [
      `${facts.years >= 1 ? 'Experienced' : 'Motivated'} ${role} ${sk ? `${sk}, ` : ''}seeking a role where I can contribute to meaningful projects and continue growing professionally.`,
      `To apply my ${facts.skills.length ? listText(facts.skills.slice(0, 3)) : 'skills'} as a ${role} in a collaborative team that values quality and continuous learning.`,
    ].map((s) => s.replace(/\s+/g, ' ').trim());
  }
  if (kind === 'introduction') {
    return [`${role}${exp ? ` ${exp}` : ''}${sk ? `, ${sk}` : ''}.`, `${role} focused on delivering quality work${facts.skills[0] ? ` with ${facts.skills[0]}` : ''}.`].map((s) => s.replace(/\s+/g, ' ').trim());
  }
  return [
    [`${facts.years >= 1 ? 'Results-driven' : 'Motivated'} ${role} ${exp}${exp && sk ? ', ' : ' '}${sk}.`, roleHistory, soft].join(' '),
    [`${role} ${sk || 'focused on high-quality work'}.`, ach, edu].join(' '),
    [`Dedicated ${role}${exp ? ` ${exp}` : ''} who enjoys solving problems and collaborating with teams.`, sk ? `Core strengths: ${listText(facts.skills.slice(0, 6))}.` : '', soft].join(' '),
  ].map((s) => s.replace(/\s+/g, ' ').replace(/\s\./g, '.').trim());
};

const SYSTEM_PROMPT = `You write CV/resume text. Use ONLY the facts provided by the user. Never invent employers, job titles, years of experience, numbers, metrics, degrees, certifications or achievements. If a fact is missing, write around it generically. Write in a professional third-person-implied style without "I". Return strictly a JSON array of 3 strings, each 2–3 sentences, no markdown.`;

const callAnthropic = async (prompt) => {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 700, system: SYSTEM_PROMPT, messages: [{ role: 'user', content: prompt }] }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`Anthropic API ${r.status}`);
  const data = await r.json();
  return data.content?.map((c) => c.text).join('') || '';
};

const callOpenAI = async (prompt) => {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: process.env.AI_MODEL || 'gpt-4o-mini', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }], temperature: 0.6 }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`OpenAI API ${r.status}`);
  const data = await r.json();
  return data.choices?.[0]?.message?.content || '';
};

// POST /api/ai/summary { kind: summary|objective|introduction, category, personal, experience, education, skills }
export const suggestSummary = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  if (!settings.aiSuggestionsEnabled) throw new ApiError(403, 'AI suggestions are disabled.');
  const kind = ['summary', 'objective', 'introduction'].includes(req.body.kind) ? req.body.kind : 'summary';
  const category = req.body.category ? await Category.findOne({ slug: String(req.body.category) }).select('name') : null;
  const facts = collectFacts(req.body);

  let suggestions = null;
  let source = 'rules';
  if (process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY) {
    const prompt = `Write 3 alternative CV ${kind === 'summary' ? 'professional summaries' : kind === 'objective' ? 'career objectives' : 'one-line introductions'} for a ${category?.name || 'professional'}.\nFacts (use only these):\n${JSON.stringify(facts, null, 2)}`;
    try {
      const text = process.env.ANTHROPIC_API_KEY ? await callAnthropic(prompt) : await callOpenAI(prompt);
      const parsed = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
      if (Array.isArray(parsed) && parsed.length) {
        suggestions = parsed.filter((s) => typeof s === 'string').slice(0, 3);
        source = 'ai';
      }
    } catch (err) {
      console.error('AI provider failed, using rule-based suggestions:', err.message);
    }
  }
  if (!suggestions) suggestions = ruleBasedSuggestions(facts, category?.name, kind);
  sendSuccess(res, { suggestions, source, note: 'Suggestions are based only on the information you entered. Review and edit before using.' });
});
