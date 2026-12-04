import { Award, BookOpen, Briefcase, FolderKanban, GraduationCap, HeartHandshake, Languages, Smile, Sparkles, User, UserCheck, Users, Wrench, BadgeCheck } from 'lucide-react';
import { Contact, NameBlock, Photo } from '../parts';
import { Body } from './common';

/** Creative / Colorful Creative – bold header shapes, timeline entries. */
export function Creative({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <>
      <header className="cv-hdr">
        <span className="cv-shape" />
        <span className="cv-shape two" />
        <Photo p={p} s={s} size={116} />
        <div style={{ flex: 1, position: 'relative' }}>
          <NameBlock p={p} />
          <Contact p={p} s={s} iconColor="#ffffff" />
        </div>
      </header>
      <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
        <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags', timeline: true, levelText: false }} sideOpts={{ timeline: false }} />
      </div>
    </>
  );
}

const SECTION_ICONS = {
  summary: User, experience: Briefcase, education: GraduationCap, skills: Wrench, projects: FolderKanban, certifications: BadgeCheck,
  languages: Languages, awards: Award, volunteer: HeartHandshake, internships: Sparkles, publications: BookOpen, references: UserCheck,
  hobbies: Smile, memberships: Users,
};

/** Marketing Professional / Fresh Graduate – icon headings and career timeline. */
export function Timeline({ cv, s, keys }) {
  const p = cv.personal;
  const icon = (k) => {
    const Icon = SECTION_ICONS[k] || User;
    return s.showIcons ? <span className="cv-hicon"><Icon size={14} color="#ffffff" strokeWidth={2.4} /></span> : null;
  };
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Photo p={p} s={s} size={86} />
          <NameBlock p={p} />
        </div>
        <Contact p={p} s={s} stack iconColor={s.primary} />
      </header>
      <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags', timeline: true }} sideOpts={{ timeline: false, skillStyle: 'bars' }} renderHeading={icon} />
    </div>
  );
}

/** Developer Portfolio – monospace accents and project cards. */
export function Developer({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <Photo p={p} s={s} size={84} />
        <div style={{ flex: 1 }}>
          <NameBlock p={p} />
          <Contact p={p} s={s} iconColor={s.primary} className="cv-p" />
        </div>
      </header>
      <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags', cards: !s.two, levelText: false }} sideOpts={{ cards: false }} />
    </div>
  );
}
