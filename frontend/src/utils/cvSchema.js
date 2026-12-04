/** Single source of truth for CV structure on the frontend. */

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);

export const SECTION_LABELS = {
  summary: 'Profile',
  experience: 'Work Experience',
  education: 'Education',
  certifications: 'Certifications',
  skills: 'Skills',
  projects: 'Projects',
  languages: 'Languages',
  awards: 'Awards & Achievements',
  volunteer: 'Volunteer Experience',
  internships: 'Internships',
  publications: 'Publications',
  references: 'References',
  hobbies: 'Hobbies & Interests',
  memberships: 'Professional Memberships',
};

export const DEFAULT_ORDER = Object.keys(SECTION_LABELS);
export const OPTIONAL_SECTIONS = ['awards', 'volunteer', 'internships', 'publications', 'references', 'hobbies', 'memberships'];
/** Sections placed in the narrow column of two-column layouts. */
export const SIDE_SECTIONS = ['skills', 'languages', 'hobbies', 'references', 'memberships'];

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote', 'Temporary', 'Self-employed'];
export const SKILL_LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
export const LANGUAGE_LEVELS = ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'];

/** Field definitions for the "Additional" sections (used by both the form and the templates). */
export const ADDITIONAL_FIELDS = {
  awards: [
    { key: 'title', label: 'Award / Achievement', required: true, placeholder: 'Enter award or achievement title' }, { key: 'issuer', label: 'Issued by', placeholder: 'Enter issuing organization' },
    { key: 'date', label: 'Date', type: 'month' }, { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Enter award description' },
  ],
  volunteer: [
    { key: 'role', label: 'Role', required: true, placeholder: 'Enter your volunteer role' }, { key: 'organization', label: 'Organization', placeholder: 'Enter organization name' },
    { key: 'startDate', label: 'Start', type: 'month' }, { key: 'endDate', label: 'End', type: 'month' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Enter your volunteer responsibilities' },
  ],
  internships: [
    { key: 'role', label: 'Internship Role', required: true, placeholder: 'Enter your internship role' }, { key: 'company', label: 'Company', placeholder: 'Enter company name' },
    { key: 'startDate', label: 'Start', type: 'month' }, { key: 'endDate', label: 'End', type: 'month' },
    { key: 'description', label: 'What you did', type: 'textarea', placeholder: 'Enter what you did during the internship' },
  ],
  publications: [
    { key: 'title', label: 'Title', required: true, placeholder: 'Enter publication title' }, { key: 'publisher', label: 'Publisher / Journal', placeholder: 'Enter publisher or journal name' },
    { key: 'date', label: 'Date', type: 'month' }, { key: 'url', label: 'Link', type: 'url', placeholder: 'Enter publication URL' },
    { key: 'description', label: 'Summary', type: 'textarea', placeholder: 'Enter publication summary' },
  ],
  references: [
    { key: 'name', label: 'Full Name', required: true, placeholder: 'Enter reference full name' }, { key: 'position', label: 'Position', placeholder: 'Enter job position' },
    { key: 'company', label: 'Company', placeholder: 'Enter company name' }, { key: 'email', label: 'Email', type: 'email', placeholder: 'Enter email address' }, { key: 'phone', label: 'Phone', type: 'tel', placeholder: 'Enter phone number' },
  ],
  hobbies: [{ key: 'name', label: 'Hobby / Interest', required: true, placeholder: 'Enter your hobby or interest' }],
  memberships: [
    { key: 'name', label: 'Membership', required: true, placeholder: 'Enter membership name' }, { key: 'organization', label: 'Organization', placeholder: 'Enter organization name' },
    { key: 'since', label: 'Member since', type: 'month' },
  ],
};

export const DEFAULT_CUSTOMIZATION = {
  fontFamily: null, fontSize: null, primaryColor: null, backgroundColor: null, textColor: null, headingColor: null, sidebarColor: null,
  sectionSpacing: 16, lineHeight: 1.45, margin: 40, showPhoto: true, showSkillLevels: true, showIcons: true,
  sectionOrder: DEFAULT_ORDER, hiddenSections: [], columns: 'auto',
};

/** Keys reset when the user switches template, so the new template shows its own look. */
export const TEMPLATE_STYLE_KEYS = ['fontFamily', 'fontSize', 'primaryColor', 'backgroundColor', 'textColor', 'headingColor', 'sidebarColor'];

export const FONT_OPTIONS = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Open Sans', 'Lato', 'Source Sans 3', 'Manrope', 'Lora', 'Merriweather', 'Playfair Display', 'EB Garamond', 'Arial', 'Georgia'];

export const emptyExperience = () => ({ id: uid(), jobTitle: '', company: '', employmentType: 'Full-time', location: '', startDate: '', endDate: '', current: false, responsibilities: '', achievements: '' });
export const emptyEducation = () => ({ id: uid(), degree: '', institution: '', field: '', startYear: '', endYear: '', grade: '', description: '' });
export const emptyProject = () => ({ id: uid(), name: '', description: '', technologies: '', url: '', github: '', image: '', metric: '' });
export const emptyCertification = () => ({ id: uid(), name: '', issuer: '', issueDate: '', expiryDate: '', url: '' });
export const emptyLanguage = () => ({ id: uid(), name: '', level: 'Professional' });
export const emptyAdditional = (section) => ({ id: uid(), ...Object.fromEntries(ADDITIONAL_FIELDS[section].map((f) => [f.key, ''])) });

export const createEmptyCV = ({ category = '', template = '', categoryData } = {}) => ({
  title: categoryData ? `${categoryData.name} CV` : 'My CV',
  category,
  template,
  personal: { fullName: '', title: categoryData?.name || '', email: '', phone: '', country: '', city: '', address: '', linkedin: '', github: '', portfolio: '', website: '', photo: '', dob: '', nationality: '' },
  summary: { professionalSummary: '', careerObjective: '', introduction: '' },
  experience: [],
  education: [],
  skills: { technical: [], professional: [], soft: [] },
  projects: [],
  certifications: [],
  languages: [],
  additional: Object.fromEntries(OPTIONAL_SECTIONS.map((k) => [k, []])),
  enabledSections: (categoryData?.recommendedSections || []).filter((s) => OPTIONAL_SECTIONS.includes(s)),
  customization: { ...DEFAULT_CUSTOMIZATION },
});

/** Fills missing keys on CVs loaded from the server or local storage. */
export const normalizeCV = (cv = {}) => {
  const base = createEmptyCV();
  const withIds = (arr) => (Array.isArray(arr) ? arr.map((x) => ({ id: x?.id || uid(), ...x })) : []);
  const skills = cv.skills || {};
  return {
    ...base,
    ...cv,
    personal: { ...base.personal, ...(cv.personal || {}) },
    summary: { ...base.summary, ...(cv.summary || {}) },
    experience: withIds(cv.experience),
    education: withIds(cv.education),
    projects: withIds(cv.projects),
    certifications: withIds(cv.certifications),
    languages: withIds(cv.languages),
    skills: Object.fromEntries(['technical', 'professional', 'soft'].map((k) => [k, withIds((skills[k] || []).map((s) => (typeof s === 'string' ? { name: s, level: '' } : s)))])),
    additional: Object.fromEntries(OPTIONAL_SECTIONS.map((k) => [k, withIds(cv.additional?.[k])])),
    enabledSections: Array.isArray(cv.enabledSections) ? cv.enabledSections : [],
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      ...(cv.customization || {}),
      sectionOrder: mergeOrder(cv.customization?.sectionOrder),
    },
  };
};

/** Keeps the user's order and appends any sections added in newer versions. */
export const mergeOrder = (order) => {
  const valid = (Array.isArray(order) ? order : []).filter((k) => DEFAULT_ORDER.includes(k));
  return [...new Set([...valid, ...DEFAULT_ORDER])];
};
