import { createContext, useContext } from 'react';
import { Calendar, Flag, Globe, Home, Link2, Mail, MapPin, Phone } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { cleanUrl, formatMonth, formatRange, hrefOf, toLines } from '../utils/format';
import { ADDITIONAL_FIELDS, SKILL_LEVELS } from '../utils/cvSchema';
import { sectionTitle } from './cvModel';

/**
 * Blocks are the smallest units that must never be split across PDF pages.
 * `keep` keeps a block on the same page as the next one (e.g. a heading and its first entry).
 */
const BlockCtx = createContext(true);
export function Block({ as: Tag = 'div', keep = false, className = '', children, ...rest }) {
  const enabled = useContext(BlockCtx);
  return (
    <Tag className={`${enabled ? 'cv-block ' : ''}${className}`} data-keep-next={enabled && keep ? 'true' : undefined} {...rest}>
      {children}
    </Tag>
  );
}
/** Renders children as one unbreakable unit (used for cards). */
export const Unbreakable = ({ className = '', children }) => (
  <div className={`cv-block ${className}`}><BlockCtx.Provider value={false}>{children}</BlockCtx.Provider></div>
);

const LinkOut = ({ url, children }) => (url ? <a href={hrefOf(url)} target="_blank" rel="noreferrer">{children}</a> : children);

/* ───────────── Header pieces ───────────── */

export const contactItems = (p) => [
  p.email && { key: 'email', icon: Mail, text: p.email, href: `mailto:${p.email}` },
  p.phone && { key: 'phone', icon: Phone, text: p.phone, href: `tel:${p.phone.replace(/\s/g, '')}` },
  (p.city || p.country) && { key: 'loc', icon: MapPin, text: [p.city, p.country].filter(Boolean).join(', ') },
  p.address && { key: 'address', icon: Home, text: p.address },
  p.linkedin && { key: 'linkedin', icon: FaLinkedin, text: cleanUrl(p.linkedin), href: hrefOf(p.linkedin), brand: true },
  p.github && { key: 'github', icon: FaGithub, text: cleanUrl(p.github), href: hrefOf(p.github), brand: true },
  p.portfolio && { key: 'portfolio', icon: Globe, text: cleanUrl(p.portfolio), href: hrefOf(p.portfolio) },
  p.website && { key: 'website', icon: Link2, text: cleanUrl(p.website), href: hrefOf(p.website) },
  p.dob && { key: 'dob', icon: Calendar, text: new Date(p.dob).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) },
  p.nationality && { key: 'nat', icon: Flag, text: p.nationality },
].filter(Boolean);

/** Contact details. `iconColor` must be a concrete colour so SVGs render correctly in PDFs. */
export function Contact({ p, s, stack = false, iconColor, separator, className = '' }) {
  const items = contactItems(p);
  if (!items.length) return null;
  if (separator) {
    return (
      <Block className={`cv-contact ${className}`}>
        {items.map((it, i) => (
          <span key={it.key}>{i > 0 && <span style={{ marginRight: 10, opacity: 0.5 }}>{separator}</span>}{it.href ? <a href={it.href}>{it.text}</a> : it.text}</span>
        ))}
      </Block>
    );
  }
  const Wrap = stack ? Block : 'div';
  return (
    <Wrap className={`${stack ? 'cv-contact-stack' : 'cv-contact cv-block'} ${className}`}>
      {items.map(({ key, icon: Icon, text, href, brand }) => {
        const content = (
          <span className="cv-ci">
            {s.showIcons && (brand ? <Icon size={12} color={iconColor} /> : <Icon size={12} color={iconColor} strokeWidth={2.2} />)}
            <span>{text}</span>
          </span>
        );
        const inner = href ? <a href={href}>{content}</a> : content;
        return stack ? <Block key={key}>{inner}</Block> : <span key={key}>{inner}</span>;
      })}
    </Wrap>
  );
}

const isRemote = (src) => /^https?:/i.test(src || '');

export function Photo({ p, s, size = 96, radius, className = '', style }) {
  if (!s.showPhoto || !p.photo) return null;
  return (
    <img
      src={p.photo}
      alt={p.fullName || 'Profile photo'}
      crossOrigin={isRemote(p.photo) ? 'anonymous' : undefined}
      className={`cv-photo ${className}`}
      style={{ width: size, height: size, ...(radius !== undefined ? { borderRadius: radius } : {}), ...style }}
    />
  );
}

export const NameBlock = ({ p, className = '' }) => (
  <Block className={className}>
    <h1 className="cv-name">{p.fullName || 'Your Name'}</h1>
    {p.title && <div className="cv-role">{p.title}</div>}
  </Block>
);

/* ───────────── Section shell ───────────── */

export function Section({ k, cv, s, opts = {}, icon, className = '' }) {
  const heading = (
    <Block as="h2" keep className="cv-h">
      {icon}
      <span>{sectionTitle(s, k)}</span>
    </Block>
  );
  if (opts.labelColumn) {
    return (
      <section className={`cv-section cv-msec ${className}`}>
        {heading}
        <div><SectionContent k={k} cv={cv} s={s} opts={opts} /></div>
      </section>
    );
  }
  return (
    <section className={`cv-section ${className}`}>
      {heading}
      <SectionContent k={k} cv={cv} s={s} opts={opts} />
    </section>
  );
}

/* ───────────── Entries ───────────── */

function EntryHead({ title, subtitle, meta, date, url, opts, keep }) {
  const below = opts.datePos === 'below' || opts.narrow;
  return (
    <Block keep={keep}>
      {below ? (
        <>
          <div className="cv-title"><LinkOut url={url}>{title}</LinkOut></div>
          {(subtitle || meta) && <div><span className="cv-sub">{subtitle}</span>{meta && <span className="cv-meta">{subtitle ? ', ' : ''}{meta}</span>}</div>}
          {date && <div className="cv-date">{date}</div>}
        </>
      ) : (
        <>
          <div className="cv-row">
            <div className="cv-title"><LinkOut url={url}>{title}</LinkOut></div>
            {date && <div className="cv-date">{date}</div>}
          </div>
          {(subtitle || meta) && <div><span className="cv-sub">{subtitle}</span>{meta && <span className="cv-meta">{subtitle ? '  |  ' : ''}{meta}</span>}</div>}
        </>
      )}
    </Block>
  );
}

const Bullets = ({ text }) => {
  const lines = toLines(text);
  if (!lines.length) return null;
  if (lines.length === 1 && lines[0].length > 140) return <Block as="p" className="cv-p">{lines[0]}</Block>;
  return <ul className="cv-ul">{lines.map((l, i) => <Block as="li" key={i}>{l}</Block>)}</ul>;
};

const Paragraph = ({ text, className = '' }) => (text ? String(text).split(/\n{2,}/).map((t, i) => <Block as="p" key={i} className={`cv-p ${className}`}>{t}</Block>) : null);

function Entries({ children, opts }) {
  return <div className={opts.timeline ? 'cv-timeline' : ''}>{children}</div>;
}

/* ───────────── Skills ───────────── */

const GROUP_LABELS = { technical: 'Technical', professional: 'Professional', soft: 'Soft Skills' };
const levelIndex = (level) => Math.max(0, SKILL_LEVELS.indexOf(level));

function Skills({ cv, s, opts }) {
  const groups = ['technical', 'professional', 'soft'].map((g) => [g, (cv.skills?.[g] || []).filter((x) => x.name?.trim())]).filter(([, list]) => list.length);
  const showLabels = groups.length > 1;
  const style = opts.skillStyle || 'tags';
  return groups.map(([g, list]) => {
    const withLevels = s.showSkillLevels && list.some((x) => x.level);
    const label = showLabels && <div className="cv-group-label">{GROUP_LABELS[g]}</div>;
    if (style === 'comma') {
      return <Block key={g} className="cv-group cv-p">{showLabels && <strong>{GROUP_LABELS[g]}: </strong>}{list.map((x) => x.name).join(', ')}</Block>;
    }
    if (style === 'bullets') {
      return (
        <div key={g} className="cv-group">
          {label && <Block keep>{label}</Block>}
          <ul className="cv-ul">{list.map((x) => <Block as="li" key={x.id || x.name}>{x.name}{withLevels && x.level && opts.levelText !== false ? ` · ${x.level}` : ''}</Block>)}</ul>
        </div>
      );
    }
    if ((style === 'bars' || style === 'dots') && withLevels) {
      return (
        <div key={g} className="cv-group">
          {label && <Block keep>{label}</Block>}
          {list.map((x) => (
            <Block key={x.id || x.name} className="cv-bar-row">
              <span>{x.name}</span>
              {style === 'bars'
                ? <span className="cv-bar">{x.level && <span style={{ width: `${(levelIndex(x.level) / 4) * 100}%` }} />}</span>
                : <span className="cv-dots">{[1, 2, 3, 4].map((n) => <i key={n} className={n <= levelIndex(x.level) ? 'on' : ''} />)}</span>}
            </Block>
          ))}
        </div>
      );
    }
    return (
      <Block key={g} className="cv-group">
        {label}
        <div className="cv-tags">
          {list.map((x) => <span key={x.id || x.name} className="cv-tag">{x.name}{withLevels && x.level && opts.levelText !== false ? <span style={{ opacity: 0.65 }}> · {x.level}</span> : null}</span>)}
        </div>
      </Block>
    );
  });
}

/* ───────────── Section content switch ───────────── */

const ADDITIONAL_VIEW = {
  awards: (e) => ({ title: e.title, subtitle: e.issuer, date: formatMonth(e.date), body: e.description }),
  volunteer: (e) => ({ title: e.role, subtitle: e.organization, date: formatRange(e.startDate, e.endDate), body: e.description }),
  internships: (e) => ({ title: e.role, subtitle: e.company, date: formatRange(e.startDate, e.endDate), body: e.description, bullets: true }),
  publications: (e) => ({ title: e.title, subtitle: e.publisher, date: formatMonth(e.date), body: e.description, url: e.url }),
  memberships: (e) => ({ title: e.name, subtitle: e.organization, date: e.since ? `Since ${formatMonth(e.since)}` : '' }),
};

export function SectionContent({ k, cv, s, opts = {} }) {
  switch (k) {
    case 'summary': {
      const { introduction, professionalSummary, careerObjective } = cv.summary || {};
      return (
        <>
          {introduction && <Paragraph text={introduction} className="cv-lead" />}
          <Paragraph text={professionalSummary} />
          {careerObjective && <Block as="p" className="cv-p"><strong style={{ color: 'var(--cv-heading)' }}>Objective: </strong>{careerObjective}</Block>}
        </>
      );
    }
    case 'experience':
      return (
        <Entries opts={opts}>
          {cv.experience.filter((e) => e.jobTitle || e.company).map((e) => {
            const hasBody = toLines(e.responsibilities).length || toLines(e.achievements).length;
            return (
              <div key={e.id} className="cv-entry">
                <EntryHead title={e.jobTitle} subtitle={e.company} meta={[e.location, e.employmentType].filter(Boolean).join(', ')} date={formatRange(e.startDate, e.endDate, e.current)} opts={opts} keep={hasBody} />
                <Bullets text={e.responsibilities} />
                {toLines(e.achievements).length > 0 && (
                  <>
                    <Block keep className="cv-label">Key achievements</Block>
                    <Bullets text={e.achievements} />
                  </>
                )}
              </div>
            );
          })}
        </Entries>
      );
    case 'education':
      return (
        <Entries opts={opts}>
          {cv.education.filter((e) => e.degree || e.institution).map((e) => (
            <div key={e.id} className="cv-entry">
              <EntryHead title={[e.degree, e.field].filter(Boolean).join(' in ')} subtitle={e.institution} meta={e.grade} date={[e.startYear, e.endYear].filter(Boolean).join(' – ')} opts={opts} keep={Boolean(e.description)} />
              <Paragraph text={e.description} />
            </div>
          ))}
        </Entries>
      );
    case 'skills':
      return <Skills cv={cv} s={s} opts={opts} />;
    case 'projects': {
      const list = cv.projects.filter((x) => x.name || x.description);
      const render = (x) => {
        const links = [x.url && <a key="u" href={hrefOf(x.url)}>{cleanUrl(x.url)}</a>, x.github && <a key="g" href={hrefOf(x.github)}>{cleanUrl(x.github)}</a>].filter(Boolean);
        const body = (
          <>
            <Block keep={Boolean(x.description)}>
              <div className="cv-row">
                <div className="cv-title"><LinkOut url={x.url || x.github}>{x.name}</LinkOut></div>
              </div>
              {x.technologies && <div className="cv-sub" style={{ fontSize: '.92em' }}>{x.technologies}</div>}
              {links.length > 0 && <div className="cv-meta">{links.reduce((acc, l, i) => (i ? [...acc, '  |  ', l] : [l]), [])}</div>}
            </Block>
            <Paragraph text={x.description} />
            {x.metric && <Block as="p" className="cv-p"><strong style={{ color: 'var(--cv-heading)' }}>Result: </strong>{x.metric}</Block>}
          </>
        );
        if (opts.cards) return <Unbreakable key={x.id} className="cv-entry">{body}</Unbreakable>;
        return (
          <div key={x.id} className="cv-entry" style={x.image && s.showPhoto ? { display: 'flex', gap: 12 } : undefined}>
            {x.image && s.showPhoto && <img src={x.image} alt={x.name || ''} crossOrigin={isRemote(x.image) ? 'anonymous' : undefined} className="cv-proj-img cv-block" />}
            <div style={{ flex: 1, minWidth: 0 }}>{body}</div>
          </div>
        );
      };
      return <div className={opts.cards ? 'cv-cards' : ''}>{list.map(render)}</div>;
    }
    case 'certifications':
      return cv.certifications.filter((c) => c.name).map((c) => (
        <Block key={c.id} className="cv-entry">
          <div className={opts.narrow ? '' : 'cv-row'}>
            <div className="cv-title" style={{ fontSize: '1em' }}><LinkOut url={c.url}>{c.name}</LinkOut></div>
            {c.issueDate && <div className="cv-date">{formatMonth(c.issueDate)}{c.expiryDate ? ` – ${formatMonth(c.expiryDate)}` : ''}</div>}
          </div>
          {c.issuer && <div className="cv-meta">{c.issuer}</div>}
        </Block>
      ));
    case 'languages':
      if (opts.skillStyle === 'comma') return <Block className="cv-p">{cv.languages.filter((l) => l.name).map((l) => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(', ')}</Block>;
      if (opts.skillStyle === 'bullets') return <ul className="cv-ul">{cv.languages.filter((l) => l.name).map((l) => <Block as="li" key={l.id}>{l.name}{l.level ? ` (${l.level})` : ''}</Block>)}</ul>;
      return cv.languages.filter((l) => l.name).map((l) => (
        <Block key={l.id} className="cv-row" style={{ marginTop: 3 }}>
          <span style={{ fontWeight: 600 }}>{l.name}</span>
          <span className="cv-meta">{l.level}</span>
        </Block>
      ));
    case 'hobbies': {
      const list = (cv.additional.hobbies || []).filter((h) => h.name);
      if (opts.skillStyle === 'comma') return <Block className="cv-p">{list.map((h) => h.name).join(', ')}</Block>;
      return <Block className="cv-tags">{list.map((h) => <span key={h.id} className="cv-tag">{h.name}</span>)}</Block>;
    }
    case 'references':
      return (
        <div className={opts.narrow ? '' : 'cv-refs'}>
          {(cv.additional.references || []).filter((r) => r.name).map((r) => (
            <Block key={r.id} className="cv-entry" style={opts.narrow ? undefined : { marginTop: 0 }}>
              <div className="cv-title" style={{ fontSize: '1em' }}>{r.name}</div>
              <div className="cv-meta">{[r.position, r.company].filter(Boolean).join(', ')}</div>
              {(r.email || r.phone) && <div className="cv-meta">{[r.email, r.phone].filter(Boolean).join('  |  ')}</div>}
            </Block>
          ))}
        </div>
      );
    default: {
      if (!ADDITIONAL_FIELDS[k]) return null;
      const view = ADDITIONAL_VIEW[k];
      return (
        <Entries opts={opts}>
          <div className={k === 'publications' ? 'cv-numbered' : ''}>
            {(cv.additional[k] || []).map(view).filter((v) => v.title).map((v, i) => (
              <div key={i} className="cv-entry">
                <EntryHead title={v.title} subtitle={v.subtitle} date={v.date} url={v.url} opts={opts} keep={Boolean(v.body)} />
                {v.bullets ? <Bullets text={v.body} /> : <Paragraph text={v.body} />}
              </div>
            ))}
          </div>
        </Entries>
      );
    }
  }
}
