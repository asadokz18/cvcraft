import { extractLinks, extractTextItems } from 'unpdf';

const SECTION_PATTERNS = [
  ['summary', /^(?:professional\s+summary|career\s+summary|executive\s+summary|summary|about\s*me|profile|career\s+objective|objective|personal\s+profile|bio)$/i],
  ['experience', /^(?:work\s+experience|professional\s+experience|employment\s+history|employment|experience|career\s+history|relevant\s+experience)$/i],
  ['education', /^(?:education\s+background|academic\s+background|educational\s+background|education|qualifications|academic\s+qualifications|academics)$/i],
  ['skills', /^(?:technical\s+skills|core\s+competencies|computer\s+skills|professional\s+skills|soft\s+skills|key\s+skills|skills|my\s+skills|areas\s+of\s+expertise|skills\s*(?:&|and)\s*competencies)$/i],
  ['projects', /^(?:projects|live\s+projects|key\s+projects|major\s+projects|selected\s+projects|notable\s+projects|portfolio|academic\s+projects|personal\s+projects|project\s+experience|projects?\s*(?:&|and)\s*experience)$/i],
  ['certifications', /^(?:(?:professional\s+)?(?:certifications?|certificates?)|licenses?\s*(?:&|and|\/)\s*certifications?|certifications?\s*(?:&|and|\/)\s*(?:courses?|training|licenses?|licences?|awards?|diplomas?|badges?)|courses?\s*(?:&|and|\/)\s*(?:certifications?|certificates?)|training\s*(?:&|and|\/)\s*(?:certifications?|certificates?)|courses|training)$/i],
  ['languages', /^(?:languages|language|languages\s+spoken)$/i],
  ['awards', /^(?:awards|awards\s*(?:&|and)\s*achievements|honors|honours|achievements)$/i],
  ['volunteer', /^(?:volunteer\s+experience|volunteering|volunteer\s+work|community\s+service)$/i],
  ['internships', /^(?:internships|internship\s+experience)$/i],
  ['publications', /^(?:publications|research\s+publications|papers)$/i],
  ['references', /^(?:references|referees)$/i],
  ['hobbies', /^(?:hobbies|hobbies\s*(?:&|and)\s*interests|interests)$/i],
  ['memberships', /^(?:memberships|professional\s+memberships|affiliations)$/i],
  ['contact', /^(?:contact|contact\s+me|my\s+contact|contact\s+information|contact\s+details|personal\s+details|personal\s+information)$/i],
];

const LEVEL_MAP = [
  [/native|mother\s*tongue/i, 'Native'],
  [/fluent|c2|proficient/i, 'Fluent'],
  [/professional|c1|advanced|good|working/i, 'Professional'],
  [/intermediate|b1|b2|conversational/i, 'Intermediate'],
  [/basic|beginner|elementary|a1|a2/i, 'Basic'],
];

const EMAIL_RX = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const URL_RX = /(?:https?:\/\/|www\.)[^\s,)]+/gi;
const LINKEDIN_RX = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-z0-9._-]+/i;
const GITHUB_RX = /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-z0-9._-]+/i;
const PHONE_RX = /(?:\+?\d[\d\s().-]{6,18}\d)/g;
const YEAR_RANGE_RX = /\b(19\d{2}|20\d{2})\s*[-–—to]+\s*(19\d{2}|20\d{2}|present|current|now)\b/i;
const SINGLE_YEAR_RX = /\b(19\d{2}|20\d{2})\b/;
const BULLET_PREFIX_RX = /^[\s•●▪◦‣∙*\-–—]+/;

/** Collapses spaced-out headings like "C O N T A C T" and strips icon glyphs/punctuation. */
const normalizeHeadingText = (s) => {
  const trimmed = String(s || '')
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .replace(/^(?:\d+[.)]\s*)/, '')
    .replace(/[:|\-–—\s]+$/, '')
    .trim();
  if (/^(?:[A-Z]\s+){2,}[A-Z](?:\s{2,}[A-Z](?:\s+[A-Z])*)*$/.test(trimmed)) {
    return trimmed.replace(/\s{2,}/g, '@@').replace(/\s+/g, '').replace(/@@/g, ' ');
  }
  return trimmed.replace(/\b([A-Z])\s+(?=[A-Z]\b)/g, '$1');
};

const matchHeading = (lineText) => {
  const cleaned = normalizeHeadingText(lineText);
  if (!cleaned || cleaned.length > 48) return null;
  for (const [key, rx] of SECTION_PATTERNS) {
    if (rx.test(cleaned)) return { key, raw: cleaned };
  }
  if (cleaned.split(/\s+/).length <= 5 && /\bcertificat/i.test(cleaned)) {
    return { key: 'certifications', raw: cleaned };
  }
  return null;
};

const groupIntoLines = (items) => {
  const valid = items.filter((it) => it.str && it.str.trim());
  if (!valid.length) return [];
  const sorted = [...valid].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows = [];
  for (const it of sorted) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - it.y) <= Math.max(3, (it.fontSize || 10) * 0.35)) {
      last.items.push(it);
    } else {
      rows.push({ y: it.y, items: [it] });
    }
  }
  return rows.map((row) => {
    row.items.sort((a, b) => a.x - b.x);
    let text = '';
    let prevEnd = null;
    let maxFont = 0;
    for (const it of row.items) {
      const part = it.str.trim();
      if (!part) continue;
      if (prevEnd !== null) {
        const gap = it.x - prevEnd;
        text += gap > 1.5 ? ' ' : '';
      }
      text += part;
      prevEnd = it.x + (it.width || part.length * 4);
      if ((it.fontSize || 0) > maxFont) maxFont = it.fontSize || 0;
    }
    return { text: text.trim(), y: row.y, maxFont, x: row.items[0]?.x ?? 0 };
  }).filter((l) => l.text);
};

/** Detects a clean two-column gutter on a PDF page so left/right sidebars stay separated. */
const splitColumns = (items) => {
  const valid = items.filter((it) => it.str && it.str.trim());
  if (valid.length < 10) return [groupIntoLines(valid)];
  const minX = Math.min(...valid.map((i) => i.x));
  const maxX = Math.max(...valid.map((i) => i.x + (i.width || 0)));
  const span = maxX - minX;
  if (span < 180) return [groupIntoLines(valid)];

  let bestSplit = null;
  let bestScore = Infinity;
  for (let x = minX + span * 0.25; x <= minX + span * 0.58; x += 8) {
    const crossing = valid.filter((i) => i.x < x - 4 && i.x + (i.width || 0) > x + 4).length;
    const left = valid.filter((i) => i.x + (i.width || 0) <= x + 4).length;
    const right = valid.filter((i) => i.x >= x - 4).length;
    if (crossing <= 2 && left >= 5 && right >= 5) {
      const score = crossing * 10 + Math.abs(left - right) * 0.1;
      if (score < bestScore) {
        bestScore = score;
        bestSplit = x;
      }
    }
  }
  if (bestSplit === null) return [groupIntoLines(valid)];

  const topCrossing = valid.filter((i) => i.x < bestSplit - 4 && i.x + (i.width || 0) > bestSplit + 4);
  const leftItems = valid.filter((i) => i.x + (i.width || 0) <= bestSplit + 4);
  const rightItems = valid.filter((i) => i.x >= bestSplit - 4);
  return [groupIntoLines(topCrossing), groupIntoLines(leftItems), groupIntoLines(rightItems)].filter((c) => c.length);
};

/** Extracts structured columns of lines and embedded URLs from a PDF buffer. */
export async function extractPdfContent(buffer) {
  const data = new Uint8Array(buffer);
  const [{ totalPages, items }, linkData] = await Promise.all([
    extractTextItems(data),
    extractLinks(data).catch(() => ({ links: [] })),
  ]);
  const columnsPerPage = items.map((pageItems) => splitColumns(pageItems));
  const allLines = columnsPerPage.flat(2);
  const links = (linkData?.links || []).flat().filter(Boolean);
  return { totalPages, columnsPerPage, allLines, links };
}

const cleanBullet = (s) => String(s || '').replace(BULLET_PREFIX_RX, '').trim();

const looksLikeContactOrNoise = (s) => (
  EMAIL_RX.test(s) ||
  LINKEDIN_RX.test(s) ||
  GITHUB_RX.test(s) ||
  URL_RX.test(s) ||
  /^\+?\d[\d\s().-]{6,}$/.test(s.trim())
);

const extractNameAndTitle = (columnsPage1) => {
  const candidates = columnsPage1.flat().filter((l) => l.text.length >= 2 && l.text.length <= 60 && !looksLikeContactOrNoise(l.text) && !matchHeading(l.text));
  if (!candidates.length) return { fullName: '', title: '' };
  const maxFont = Math.max(...candidates.map((c) => c.maxFont || 0));
  // Prefer the column containing the largest heading font
  let bestCol = columnsPage1[0];
  if (maxFont > 0) {
    const colWithMax = columnsPage1.find((col) => col.some((l) => (l.maxFont || 0) >= maxFont - 0.5 && !matchHeading(l.text) && !looksLikeContactOrNoise(l.text)));
    if (colWithMax) bestCol = colWithMax;
  }
  const idx = bestCol.findIndex((l) => (maxFont > 0 ? (l.maxFont || 0) >= maxFont - 1 : true) && !matchHeading(l.text) && !looksLikeContactOrNoise(l.text) && l.text.split(/\s+/).length <= 6);
  if (idx === -1) return { fullName: candidates[0].text, title: '' };
  let fullName = bestCol[idx].text;
  let nextIdx = idx + 1;
  // Handle two-line large-font names (e.g. "Mariana" / "Napolitani")
  if (nextIdx < bestCol.length && maxFont > 0 && Math.abs((bestCol[nextIdx].maxFont || 0) - (bestCol[idx].maxFont || 0)) <= 1 && bestCol[nextIdx].text.split(/\s+/).length <= 3 && !matchHeading(bestCol[nextIdx].text)) {
    fullName = `${fullName} ${bestCol[nextIdx].text}`;
    nextIdx += 1;
  }
  let title = '';
  const maybeTitle = bestCol[nextIdx]?.text || '';
  if (maybeTitle && maybeTitle.length <= 70 && !matchHeading(maybeTitle) && !looksLikeContactOrNoise(maybeTitle)) {
    title = maybeTitle;
  }
  return { fullName, title };
};

const parseLanguageLine = (raw) => {
  const line = cleanBullet(raw);
  if (!line || line.length > 70) return null;
  const paren = line.match(/^([^(]+)\(([^)]+)\)$/);
  const sep = line.match(/^([^—\-:|]+)\s*[—\-:|]+\s*(.+)$/);
  const name = (paren?.[1] || sep?.[1] || line).trim();
  const levelRaw = (paren?.[2] || sep?.[2] || '').trim();
  if (!name || name.length > 35) return null;
  let level = 'Professional';
  if (levelRaw) {
    const matched = LEVEL_MAP.find(([rx]) => rx.test(levelRaw));
    level = matched ? matched[1] : levelRaw.slice(0, 25);
  }
  return { name, level };
};

const splitCommaRespectingParens = (text) => {
  const out = [];
  let cur = '';
  let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    if (depth === 0 && (ch === ',' || ch === '|' || ch === '•')) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};

const parseSkillsLines = (lines, headingRaw) => {
  // Merge lines that wrap mid-phrase (e.g. ending with '&', ',', '(' or unclosed parenthesis)
  const merged = [];
  for (const raw of lines) {
    const cleaned = cleanBullet(raw);
    if (!cleaned) continue;
    const prev = merged[merged.length - 1];
    const openParens = prev ? (prev.match(/\(/g)?.length || 0) - (prev.match(/\)/g)?.length || 0) : 0;
    if (prev && !BULLET_PREFIX_RX.test(raw) && (/[&,/\-–—]$/.test(prev) || openParens > 0 || prev.endsWith(':'))) {
      merged[merged.length - 1] = `${prev} ${cleaned}`.replace(/\s+/g, ' ');
    } else {
      merged.push(cleaned);
    }
  }
  const items = [];
  const seen = new Set();
  for (const line of merged) {
    const parts = splitCommaRespectingParens(line);
    for (const p of parts) {
      if (!p || p.length > 80) continue;
      const key = p.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ name: p, level: '' });
      }
    }
  }
  const h = headingRaw.toLowerCase();
  if (h.includes('soft')) return { soft: items };
  if (h.includes('professional') || h.includes('competenc')) return { professional: items };
  return { technical: items };
};

const parseEducationLines = (lines) => {
  const entries = [];
  let current = null;
  const degreeRx = /\b(bachelor|master|phd|doctorate|bs|ba|bsc|ms|ma|msc|mba|b\.?\s*sc|m\.?\s*sc|intermediate|matric|matriculation|high\s+school|diploma|associate|f\.?\s*sc|o-?level|a-?level)(?=\b|\s|$)/i;
  const schoolRx = /\b(university|college|school|institute|academy|polytechnic)\b/i;
  const gradeRx = /(?:cgpa\s*[:\-]?\s*[\d.]+(?:\s*\|\s*grade\s*[:\-]?\s*[a-z0-9+-]+)?|\d+(?:\.\d+)?\s*\/\s*\d+\s*marks?(?:\s*\|\s*grade\s*[:\-]?\s*[a-z0-9+-]+)?|(?:gpa|grade|percentage|score)\s*[:\-]?\s*[^·|\n]+)/i;

  const pushCurrent = () => {
    if (current && (current.degree || current.institution)) entries.push(current);
    current = null;
  };

  for (const raw of lines) {
    const line = cleanBullet(raw);
    if (!line) continue;
    const yrRange = line.match(YEAR_RANGE_RX);
    const singleYr = line.match(SINGLE_YEAR_RX);
    const isGradeOnly = gradeRx.test(line) && !degreeRx.test(line) && !schoolRx.test(line) && line.length <= 65;
    const startsNew = !isGradeOnly && (degreeRx.test(line) || (schoolRx.test(line) && (!current || current.institution)));

    if (startsNew && current && (current.degree || current.institution)) {
      pushCurrent();
    }
    if (!current) {
      current = { degree: '', field: '', institution: '', startYear: '', endYear: '', grade: '', description: '' };
    }
    if (yrRange) {
      current.startYear ||= yrRange[1];
      current.endYear ||= yrRange[2];
    } else if (singleYr && !current.endYear && !/\d+\s*\/\s*\d+/.test(line)) {
      current.endYear = singleYr[1];
    }

    const gradeMatch = line.match(gradeRx);
    if (gradeMatch && !current.grade) current.grade = gradeMatch[0].trim();

    if (isGradeOnly) continue;

    if (degreeRx.test(line) && !current.degree) {
      current.degree = line.replace(YEAR_RANGE_RX, '').replace(/\([^)]*\)/g, '').replace(/[·|].*$/, '').trim();
      if (schoolRx.test(line) && !current.institution && /\s[-–—]\s/.test(line)) {
        const [, ...rest] = line.split(/\s[-–—]\s/);
        current.institution = rest.join(' - ').replace(YEAR_RANGE_RX, '').replace(/\s+\b(?:19\d{2}|20\d{2})\b\s*$/, '').replace(/[,|\-–—\s]+$/, '').trim();
        current.degree = line.split(/\s[-–—]\s/)[0].trim();
      }
    } else if (schoolRx.test(line) && !current.institution) {
      current.institution = line.split(/[·|]/)[0].replace(YEAR_RANGE_RX, '').replace(/\s+\b(?:19\d{2}|20\d{2})\b\s*$/, '').replace(/[,|\-–—\s]+$/, '').trim();
    } else if (!current.degree && !current.institution) {
      current.degree = line;
    } else {
      const stripped = line.replace(YEAR_RANGE_RX, '').replace(gradeRx, '').replace(/^[·|\s]+|[·|\s]+$/g, '').trim();
      if (stripped && !/^(?:marks|grade|cgpa|gpa)$/i.test(stripped)) {
        current.description = [current.description, stripped].filter(Boolean).join('\n');
      }
    }
  }
  pushCurrent();
  return entries;
};

const parseCertificationLines = (lines) => {
  const entries = [];
  let current = null;
  let expectIssuer = false;
  const issuerCueRx = /\b(university|institute|center|centre|academy|program|saylani|navttc|coursera|udemy|google|microsoft|meta|aws|cisco|ibm|oracle|typing\.com|issued\s+by|verified|department|dept|ministry|council|board)\b/i;
  const continuationRx = /^(?:university|college|institute|center|centre|school|grade|cgpa|gpa|marks|batch|dept|department|program|level|\()/i;
  const monthDateRx = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}\b|\b(19\d{2}|20\d{2})\b/i;

  const pushCurrent = () => {
    if (current && current.name) entries.push(current);
    current = null;
    expectIssuer = false;
  };

  for (const raw of lines) {
    const isBullet = BULLET_PREFIX_RX.test(raw);
    const line = cleanBullet(raw);
    if (!line) continue;
    const hadTrailingDash = /[—–\-|]\s*$/.test(line);
    const hasInnerSep = /\s[—|]\s/.test(line);
    const urlMatch = line.match(URL_RX)?.[0] || '';
    const dateMatch = line.match(YEAR_RANGE_RX) || line.match(monthDateRx);
    const cleanLine = line.replace(URL_RX, '').replace(/^[·|\-–—\s]+|[·|\-–—\s]+$/g, '').trim();
    const startsNewCert = isBullet || hadTrailingDash || hasInnerSep;

    if (current && !startsNewCert && (urlMatch || expectIssuer || (!current.issuer && (issuerCueRx.test(cleanLine) || (dateMatch && cleanLine.length < 40))) || (current.issuer && (continuationRx.test(cleanLine) || /^[a-z]/.test(cleanLine))))) {
      if (urlMatch && !current.url) current.url = urlMatch;
      if (dateMatch && !current.issueDate) current.issueDate = dateMatch[0];
      const issuerPart = cleanLine.replace(YEAR_RANGE_RX, '').trim();
      if (issuerPart && issuerPart !== dateMatch?.[0]) {
        current.issuer = current.issuer ? `${current.issuer} ${issuerPart}`.replace(/\s+/g, ' ') : issuerPart;
      }
      expectIssuer = hadTrailingDash;
      continue;
    }

    pushCurrent();
    const parts = cleanLine.split(/\s*[—|]\s*/);
    current = {
      name: parts[0] || cleanLine || line,
      issuer: parts.slice(1).join(' · ').trim(),
      issueDate: dateMatch?.[0] || '',
      expiryDate: '',
      url: urlMatch,
    };
    expectIssuer = hadTrailingDash && !current.issuer;
  }
  pushCurrent();
  return entries;
};

const parseExperienceLines = (lines) => {
  const entries = [];
  let current = null;
  const pushCurrent = () => {
    if (current && (current.jobTitle || current.company || current.responsibilities)) entries.push(current);
    current = null;
  };

  for (const raw of lines) {
    const isBullet = BULLET_PREFIX_RX.test(raw);
    const line = cleanBullet(raw);
    if (!line) continue;
    const yrRange = line.match(YEAR_RANGE_RX);

    if (!isBullet && (yrRange || (!current && line.length <= 75))) {
      if (current && (current.responsibilities || current.jobTitle)) pushCurrent();
      if (!current) current = { jobTitle: '', company: '', employmentType: 'Full-time', location: '', startDate: '', endDate: '', current: false, responsibilities: '', achievements: '' };
      if (yrRange) {
        current.startDate ||= yrRange[1];
        if (/present|current|now/i.test(yrRange[2])) current.current = true;
        else current.endDate ||= yrRange[2];
        const rest = line.replace(YEAR_RANGE_RX, '').replace(/^[\s()|\-–—]+|[\s()|\-–—]+$/g, '').trim();
        if (rest && !current.jobTitle) current.jobTitle = rest;
      } else if (!current.jobTitle) {
        current.jobTitle = line;
      } else if (!current.company) {
        current.company = line;
      } else {
        current.responsibilities = [current.responsibilities, line].filter(Boolean).join('\n');
      }
      continue;
    }

    if (!current) {
      current = { jobTitle: 'Experience', company: '', employmentType: 'Full-time', location: '', startDate: '', endDate: '', current: false, responsibilities: '', achievements: '' };
    }
    if (!isBullet && current.jobTitle && !current.company && line.length <= 65 && !current.responsibilities) {
      current.company = line;
    } else {
      current.responsibilities = [current.responsibilities, line].filter(Boolean).join('\n');
    }
  }
  pushCurrent();
  return entries;
};

const detectBestCategory = (cv, categories = []) => {
  if (!categories.length) return '';
  const haystack = [
    cv.personal?.title,
    cv.summary?.professionalSummary,
    cv.summary?.careerObjective,
    ...(cv.skills?.technical || []).map((s) => s.name),
    ...(cv.skills?.professional || []).map((s) => s.name),
  ].filter(Boolean).join(' ').toLowerCase();

  let bestSlug = categories[0].slug;
  let bestScore = -1;
  for (const cat of categories) {
    let score = 0;
    if (haystack.includes(cat.name.toLowerCase())) score += 8;
    const catSkills = [...(cat.skills?.technical || []), ...(cat.skills?.professional || [])];
    for (const sk of catSkills) {
      if (sk && haystack.includes(sk.toLowerCase())) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestSlug = cat.slug;
    }
  }
  if (bestScore <= 0) {
    const general = categories.find((c) => c.slug === 'non-technical-general');
    return general?.slug || categories[0].slug;
  }
  return bestSlug;
};

const ruleBasedParseCV = ({ columnsPerPage, allLines, links }, categories = []) => {
  const fullText = allLines.map((l) => l.text).join('\n');
  const { fullName, title } = extractNameAndTitle(columnsPerPage[0] || []);

  const email = (links.find((l) => l.startsWith('mailto:'))?.replace(/^mailto:/i, '') || fullText.match(EMAIL_RX)?.[0] || '').trim();
  const linkedin = (links.find((l) => LINKEDIN_RX.test(l)) || fullText.match(LINKEDIN_RX)?.[0] || '').trim();
  const github = (links.find((l) => GITHUB_RX.test(l)) || fullText.match(GITHUB_RX)?.[0] || '').trim();
  const urls = [...links, ...(fullText.match(URL_RX) || [])].filter((u) => !u.startsWith('mailto:') && !LINKEDIN_RX.test(u) && !GITHUB_RX.test(u));
  const website = (urls[0] || '').trim();

  const phones = (fullText.match(PHONE_RX) || []).map((p) => p.trim()).filter((p) => !YEAR_RANGE_RX.test(p) && p.replace(/\D/g, '').length >= 7);
  const phone = phones[0] || '';

  // Collect section blocks per column on every page so multi-column sections never bleed into each other
  const sections = [];
  for (const pageCols of columnsPerPage) {
    for (const col of pageCols) {
      let current = null;
      for (const line of col) {
        const heading = matchHeading(line.text);
        if (heading) {
          if (current) sections.push(current);
          current = { key: heading.key, raw: heading.raw, lines: [] };
        } else if (current) {
          current.lines.push(line.text);
        }
      }
      if (current) sections.push(current);
    }
  }

  const cv = {
    title: fullName ? `${fullName} CV` : 'Imported CV',
    personal: { fullName, title, email, phone, country: '', city: '', address: '', linkedin, github, portfolio: website, website: '', photo: '', dob: '', nationality: '' },
    summary: { professionalSummary: '', careerObjective: '', introduction: '' },
    experience: [],
    education: [],
    skills: { technical: [], professional: [], soft: [] },
    projects: [],
    certifications: [],
    languages: [],
    additional: { awards: [], volunteer: [], internships: [], publications: [], references: [], hobbies: [], memberships: [] },
    enabledSections: [],
  };

  for (const sec of sections) {
    if (!sec.lines.length) continue;
    switch (sec.key) {
      case 'contact': {
        const contactLines = sec.lines.filter((l) => !EMAIL_RX.test(l) && !LINKEDIN_RX.test(l) && !GITHUB_RX.test(l) && !URL_RX.test(l) && !PHONE_RX.test(l));
        const addrLine = contactLines.find((l) => /,/.test(l) || /\b(street|st|road|rd|city|district|tehsil|p\.?o|pakistan|usa|uk)\b/i.test(l));
        if (addrLine && !cv.personal.address) cv.personal.address = addrLine;
        break;
      }
      case 'summary': {
        const joined = sec.lines.join(' ').replace(/\s+/g, ' ').trim();
        if (/objective/i.test(sec.raw) && !cv.summary.careerObjective) cv.summary.careerObjective = joined;
        else cv.summary.professionalSummary = [cv.summary.professionalSummary, joined].filter(Boolean).join('\n\n');
        break;
      }
      case 'education':
        cv.education.push(...parseEducationLines(sec.lines));
        break;
      case 'experience':
        cv.experience.push(...parseExperienceLines(sec.lines));
        break;
      case 'skills': {
        const parsed = parseSkillsLines(sec.lines, sec.raw);
        for (const [k, list] of Object.entries(parsed)) cv.skills[k].push(...list);
        break;
      }
      case 'languages':
        cv.languages.push(...sec.lines.map(parseLanguageLine).filter(Boolean));
        break;
      case 'certifications':
        cv.certifications.push(...parseCertificationLines(sec.lines));
        break;
      case 'projects':
        cv.projects.push({ name: cleanBullet(sec.lines[0]), description: sec.lines.slice(1).map(cleanBullet).join('\n'), technologies: '', url: '', github: '', image: '', metric: '' });
        break;
      case 'hobbies': {
        const list = sec.lines.map(cleanBullet).flatMap((l) => l.split(/[,|]+/)).map((s) => s.trim()).filter(Boolean).map((name) => ({ name }));
        if (list.length) { cv.additional.hobbies.push(...list); cv.enabledSections.push('hobbies'); }
        break;
      }
      case 'awards':
        cv.additional.awards.push(...sec.lines.map(cleanBullet).filter(Boolean).map((title) => ({ title, issuer: '', date: '', description: '' })));
        if (cv.additional.awards.length) cv.enabledSections.push('awards');
        break;
      case 'volunteer':
        cv.additional.volunteer.push(...sec.lines.map(cleanBullet).filter(Boolean).map((role) => ({ role, organization: '', startDate: '', endDate: '', description: '' })));
        if (cv.additional.volunteer.length) cv.enabledSections.push('volunteer');
        break;
      case 'references':
        cv.additional.references.push(...sec.lines.map(cleanBullet).filter(Boolean).map((name) => ({ name, position: '', company: '', email: '', phone: '' })));
        if (cv.additional.references.length) cv.enabledSections.push('references');
        break;
      default:
        break;
    }
  }

  cv.enabledSections = [...new Set(cv.enabledSections)];
  cv.category = detectBestCategory(cv, categories);
  return cv;
};

const AI_EXTRACT_PROMPT = `Extract structured CV data from the text below into a single JSON object matching this exact shape (omit nothing, use "" or [] when missing, never invent facts):
{
  "personal": { "fullName": "", "title": "", "email": "", "phone": "", "country": "", "city": "", "address": "", "linkedin": "", "github": "", "portfolio": "", "website": "" },
  "summary": { "professionalSummary": "", "careerObjective": "", "introduction": "" },
  "experience": [{ "jobTitle": "", "company": "", "employmentType": "Full-time", "location": "", "startDate": "", "endDate": "", "current": false, "responsibilities": "", "achievements": "" }],
  "education": [{ "degree": "", "field": "", "institution": "", "startYear": "", "endYear": "", "grade": "", "description": "" }],
  "skills": { "technical": [{ "name": "", "level": "" }], "professional": [{ "name": "", "level": "" }], "soft": [{ "name": "", "level": "" }] },
  "projects": [{ "name": "", "description": "", "technologies": "", "url": "", "github": "", "metric": "" }],
  "certifications": [{ "name": "", "issuer": "", "issueDate": "", "expiryDate": "", "url": "" }],
  "languages": [{ "name": "", "level": "Professional" }]
}
Return ONLY valid JSON.`;

const aiParseCV = async (text, links) => {
  const prompt = `${AI_EXTRACT_PROMPT}\n\nLinks: ${JSON.stringify(links.slice(0, 15))}\n\nCV Text:\n${text.slice(0, 14000)}`;
  let raw = '';
  if (process.env.ANTHROPIC_API_KEY) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 2200, messages: [{ role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error(`Anthropic API ${r.status}`);
    raw = (await r.json()).content?.map((c) => c.text).join('') || '';
  } else if (process.env.OPENAI_API_KEY) {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], temperature: 0.1 }),
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) throw new Error(`OpenAI API ${r.status}`);
    raw = (await r.json()).choices?.[0]?.message?.content || '';
  } else {
    return null;
  }
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  return JSON.parse(raw.slice(start, end + 1));
};

/** Parses an uploaded PDF CV buffer into CVCraft's CV schema. */
export async function parseCVFromPdf(buffer, categories = []) {
  const extracted = await extractPdfContent(buffer);
  const textLen = extracted.allLines.map((l) => l.text).join('').replace(/\s+/g, '').length;
  if (textLen < 20) {
    return { empty: true, meta: { pages: extracted.totalPages, lineCount: 0 } };
  }

  const fallback = ruleBasedParseCV(extracted, categories);
  let source = 'rules';
  let cv = fallback;

  if (process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY) {
    try {
      const textForAi = extracted.columnsPerPage.flat().map((col) => col.map((l) => l.text).join('\n')).join('\n\n');
      const aiCv = await aiParseCV(textForAi, extracted.links);
      if (aiCv && typeof aiCv === 'object') {
        cv = {
          ...fallback,
          ...aiCv,
          personal: { ...fallback.personal, ...(aiCv.personal || {}) },
          summary: { ...fallback.summary, ...(aiCv.summary || {}) },
          skills: { ...fallback.skills, ...(aiCv.skills || {}) },
        };
        cv.title = cv.personal?.fullName ? `${cv.personal.fullName} CV` : fallback.title;
        cv.category = detectBestCategory(cv, categories);
        source = 'ai';
      }
    } catch (err) {
      console.error('AI CV PDF parse failed, using rule-based parser:', err.message);
    }
  }

  return {
    empty: false,
    cv,
    meta: { pages: extracted.totalPages, lineCount: extracted.allLines.length, source },
  };
}
