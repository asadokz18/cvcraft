/**
 * Lightweight, offline spelling & grammar assistant for CV text.
 * Works alongside the browser's built-in spellcheck (all textareas have spellCheck enabled).
 */
const MISSPELLINGS = {
  recieve: 'receive', recieved: 'received', acheive: 'achieve', acheived: 'achieved', acheivement: 'achievement', managment: 'management',
  seperate: 'separate', occured: 'occurred', definately: 'definitely', untill: 'until', sucessful: 'successful', sucessfully: 'successfully',
  enviroment: 'environment', experiance: 'experience', responsibilty: 'responsibility', responsiblities: 'responsibilities', langauge: 'language',
  developement: 'development', knowlege: 'knowledge', adress: 'address', comittee: 'committee', accomodate: 'accommodate', begining: 'beginning',
  buisness: 'business', calender: 'calendar', commited: 'committed', existance: 'existence', goverment: 'government', independant: 'independent',
  maintainance: 'maintenance', neccessary: 'necessary', necesary: 'necessary', oppurtunity: 'opportunity', oportunity: 'opportunity', persue: 'pursue',
  prefered: 'preferred', recomend: 'recommend', refered: 'referred', relevent: 'relevant', sucess: 'success', truely: 'truly', wich: 'which',
  writting: 'writing', analasis: 'analysis', analysys: 'analysis', strategys: 'strategies', comunication: 'communication', communcation: 'communication',
  colaborated: 'collaborated', collaberated: 'collaborated', profesional: 'professional', proffesional: 'professional', performace: 'performance',
  implemeted: 'implemented', implimented: 'implemented', optimzed: 'optimized', databse: 'database', javascipt: 'JavaScript', recieving: 'receiving',
  lisence: 'license', liason: 'liaison', millenium: 'millennium', occassion: 'occasion', priviledge: 'privilege', publically: 'publicly', reccomend: 'recommend',
  succesful: 'successful', teh: 'the', thier: 'their', tommorrow: 'tomorrow', wierd: 'weird', excellant: 'excellent', guarentee: 'guarantee',
};

const WEAK_PHRASES = [
  { rx: /\bresponsible for\b/i, tip: 'Replace "responsible for" with an action verb such as "Led", "Managed" or "Delivered".' },
  { rx: /\bworked on\b/i, tip: '"Worked on" is vague — try "Built", "Developed" or "Designed".' },
  { rx: /\bhelped (with|to)?\b/i, tip: 'Instead of "helped", say exactly what you did: "Coordinated", "Supported", "Contributed".' },
  { rx: /\bduties included\b/i, tip: 'Avoid "duties included" — start each bullet with a strong action verb.' },
  { rx: /\b(very|really|extremely)\b/i, tip: 'Intensifiers like "very" weaken writing — use a stronger word or a number.' },
];

export function checkText(text = '') {
  const issues = [];
  if (!text.trim()) return issues;
  const words = text.match(/\b[\p{L}']+\b/gu) || [];
  const seen = new Set();
  words.forEach((w) => {
    const fix = MISSPELLINGS[w.toLowerCase()];
    if (fix && !seen.has(w)) {
      seen.add(w);
      issues.push({ type: 'spelling', message: `"${w}" may be misspelled — did you mean "${fix}"?`, find: w, replace: fix });
    }
  });
  const rep = /\b(\w+)\s+\1\b/i.exec(text);
  if (rep && !/^\d+$/.test(rep[1])) issues.push({ type: 'grammar', message: `Repeated word: "${rep[0]}".`, find: rep[0], replace: rep[1] });
  if (/ {2,}/.test(text)) issues.push({ type: 'style', message: 'Double spaces found.', find: /  +/g, replace: ' ' });
  if (/(^|\s)i(\s|')/.test(text)) issues.push({ type: 'grammar', message: 'The pronoun "I" should be capitalised.', find: /(^|\s)i(?=\s|')/g, replace: '$1I' });
  if (/[.!?]\s+[a-z]/.test(text)) issues.push({ type: 'grammar', message: 'A sentence starts with a lowercase letter.', find: /([.!?]\s+)([a-z])/g, replace: (_m, a, b) => a + b.toUpperCase(), fn: true });
  if (/\[[^\]]*\]/.test(text)) issues.push({ type: 'placeholder', message: 'Replace the [bracketed] placeholders with your own real details or remove them.' });
  const firstPerson = (text.match(/\b(I|me|my|I'm|I've)\b/g) || []).length;
  if (firstPerson >= 2) issues.push({ type: 'style', message: 'CVs usually avoid first-person pronouns ("I", "my"). Start with action verbs instead.' });
  WEAK_PHRASES.forEach(({ rx, tip }) => rx.test(text) && issues.push({ type: 'style', message: tip }));
  text.split(/[.!?]+/).forEach((sentence) => {
    const n = sentence.trim().split(/\s+/).filter(Boolean).length;
    if (n > 38 && !issues.some((i) => i.type === 'length')) issues.push({ type: 'length', message: `One sentence is ${n} words long — consider splitting it.` });
  });
  return issues;
}

/** Applies an auto-fixable issue to the text. */
export function applyFix(text, issue) {
  if (issue.find === undefined || issue.replace === undefined) return text;
  if (issue.find instanceof RegExp) return text.replace(issue.find, issue.replace);
  return text.replace(new RegExp(`\\b${issue.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'), issue.replace);
}
