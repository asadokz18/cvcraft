import { Award, BadgeCheck, BookOpen, Briefcase, FolderKanban, GraduationCap, HeartHandshake, Languages, Smile, Sparkles, User, UserCheck, Users, Wrench } from 'lucide-react';
import { Section } from '../parts';
import { splitSections } from '../cvModel';

export const SECTION_ICONS = {
  summary: User, experience: Briefcase, education: GraduationCap, skills: Wrench, projects: FolderKanban, certifications: BadgeCheck,
  languages: Languages, awards: Award, volunteer: HeartHandshake, internships: Sparkles, publications: BookOpen, references: UserCheck,
  hobbies: Smile, memberships: Users,
};

export const SectionIcon = ({ k, color = 'currentColor', size = 14 }) => {
  const Icon = SECTION_ICONS[k] || User;
  return <Icon size={size} color={color} strokeWidth={2.3} />;
};

/** Splits keys putting summary + sidebar sections in `side` (used by sidebar-summary layouts). */
export const splitWithSummary = (keys) => {
  const { main, side } = splitSections(keys);
  if (!main.includes('summary')) return { main, side };
  return { main: main.filter((k) => k !== 'summary'), side: ['summary', ...side] };
};

/**
 * Renders sections either in a single column or split into main + side columns
 * depending on the resolved `s.two` setting (template default or user override).
 */
export function Body({ cv, s, keys, opts = {}, sideOpts = {}, sideWidth = '34%', sideClass = '', renderHeading }) {
  if (!s.two) {
    return <div className="cv-grow">{keys.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={opts} icon={renderHeading?.(k)} />)}</div>;
  }
  const { main, side } = splitSections(keys);
  return (
    <div className="cv-cols" style={{ gridTemplateColumns: `minmax(0,1fr) ${sideWidth}` }}>
      <div>{main.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={opts} icon={renderHeading?.(k)} />)}</div>
      {side.length > 0 && <div className={sideClass}>{side.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={{ ...opts, narrow: true, ...sideOpts }} icon={renderHeading?.(k)} />)}</div>}
    </div>
  );
}
