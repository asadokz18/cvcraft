import { ChevronRight, User } from 'lucide-react';
import { Contact, NameBlock, Photo, Section } from '../parts';
import { splitSections } from '../cvModel';
import { isDark, withAlpha } from '../../utils/format';
import { Body, SectionIcon, splitWithSummary } from './common';

/** Navy Amber Pill – dark sidebar with gold accents, skill bars and pill headings. */
export function PillSidebar({ cv, s, keys }) {
  const p = cv.personal;
  const sideDark = isDark(s.sidebar);
  const pillText = isDark(s.primary) ? '#ffffff' : '#0b1933';
  const sideIcon = (k) => (s.showIcons ? <SectionIcon k={k} color={s.primary} size={15} /> : null);
  const mainIcon = (k) => (s.showIcons ? <SectionIcon k={k} color={pillText} size={14} /> : null);

  if (!s.two) {
    return (
      <>
        <header className="cv-band">
          <Photo p={p} s={s} size={104} />
          <div style={{ flex: 1 }}>
            <NameBlock p={p} />
            <Contact p={p} s={s} iconColor={s.primary} />
          </div>
        </header>
        <div className="cv-pad cv-grow">
          {keys.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={mainIcon(k)} opts={{ skillStyle: 'bars' }} />)}
        </div>
      </>
    );
  }

  const { main, side } = splitSections(keys);
  const right = s.sidebarPosition === 'right';
  const aside = (
    <aside className={`cv-aside ${sideDark ? '' : 'light'}`}>
      <span className="cv-pill-bar top" />
      {p.photo && s.showPhoto && (
        <div className="cv-photo-wrap">
          <Photo p={p} s={s} size={136} />
        </div>
      )}
      <section className="cv-section">
        <h2 className="cv-h cv-block" data-keep-next="true">
          {s.showIcons && <User size={15} color={s.primary} strokeWidth={2.3} />}
          <span>Contact</span>
        </h2>
        <Contact p={p} s={s} stack iconColor={s.primary} />
      </section>
      {side.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={sideIcon(k)} opts={{ narrow: true, skillStyle: 'bars' }} />)}
    </aside>
  );

  return (
    <div className="cv-sb" style={{ gridTemplateColumns: right ? 'minmax(0,1fr) 35%' : '35% minmax(0,1fr)', '--cv-pill-text': pillText }}>
      {!right && aside}
      <main className="cv-main">
        <span className="cv-pill-bar edge-top" />
        <span className="cv-pill-bar edge-bot" />
        <header className="cv-mainhdr"><NameBlock p={p} /></header>
        {main.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={mainIcon(k)} opts={{ timeline: true, skillStyle: 'tags' }} />)}
      </main>
      {right && aside}
    </div>
  );
}

/** Shared renderer for Charcoal Curve and Sage Organic (sidebar summary + dot-timeline main). */
function SidebarTimeline({ cv, s, keys, lightSidebar = false, decor = null, photoWrapClass = '', sideWidth = '36%' }) {
  const p = cv.personal;
  const sideDark = !lightSidebar && isDark(s.sidebar);
  const sideHeadingColor = lightSidebar ? s.primary : (sideDark ? '#ffffff' : s.heading);
  const sideIcon = (k) => (s.showIcons ? <SectionIcon k={k} color={sideHeadingColor} size={14} /> : null);
  const mainIcon = (k) => (s.showIcons ? <SectionIcon k={k} color={s.primary} size={15} /> : null);

  if (!s.two) {
    return (
      <div className="cv-pad cv-grow" style={{ position: 'relative' }}>
        {decor}
        <header className="cv-single-hdr">
          <Photo p={p} s={s} size={100} />
          <div style={{ flex: 1 }}>
            <NameBlock p={p} />
            <Contact p={p} s={s} iconColor={s.primary} />
          </div>
        </header>
        <Body cv={cv} s={s} keys={keys} opts={{ timeline: true, skillStyle: 'bullets' }} renderHeading={mainIcon} />
      </div>
    );
  }

  const { main, side } = splitWithSummary(keys);
  const hasSummary = side.includes('summary');
  const restSide = side.filter((k) => k !== 'summary');
  const right = s.sidebarPosition === 'right';

  const aside = (
    <aside className={`cv-aside ${lightSidebar ? 'organic' : (sideDark ? '' : 'light')}`}>
      {p.photo && s.showPhoto && (
        <div className={photoWrapClass}>
          <Photo p={p} s={s} size={142} />
        </div>
      )}
      {hasSummary && <Section k="summary" cv={cv} s={s} icon={sideIcon('summary')} opts={{ narrow: true }} />}
      <section className="cv-section">
        <h2 className="cv-h cv-block" data-keep-next="true">
          {sideIcon('references')}
          <span>Contact</span>
        </h2>
        <Contact p={p} s={s} stack iconColor={sideHeadingColor} />
      </section>
      {restSide.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={sideIcon(k)} opts={{ narrow: true, skillStyle: 'bullets', levelText: false }} />)}
    </aside>
  );

  return (
    <div className="cv-sb" style={{ gridTemplateColumns: right ? `minmax(0,1fr) ${sideWidth}` : `${sideWidth} minmax(0,1fr)`, position: 'relative' }}>
      {decor}
      {!right && aside}
      <main className="cv-main">
        <header className="cv-mainhdr"><NameBlock p={p} /></header>
        {main.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={mainIcon(k)} opts={{ timeline: true, skillStyle: 'bullets' }} />)}
      </main>
      {right && aside}
    </div>
  );
}

/** Charcoal Curve – dark sidebar with white arched photo cutout and dot timeline. */
export function CurvedSidebar({ cv, s, keys }) {
  return <SidebarTimeline cv={cv} s={s} keys={keys} photoWrapClass="cv-curve-cap" />;
}

/** Sage Organic – pastel curved backdrop, delicate botanical line waves and dot timeline. */
export function SageOrganic({ cv, s, keys }) {
  const tint = withAlpha(s.primary, 0.2);
  const decor = (
    <svg className="cv-sage-bg" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,0 H415 C455,155 430,360 225,405 C115,430 45,380 0,340 Z" fill={tint} />
      <path d="M794,250 C690,260 615,355 625,465 C635,575 720,635 794,650 Z" fill={tint} />
      <path d="M794,205 C675,215 615,305 635,400 C655,495 735,515 794,500" fill="none" stroke={s.primary} strokeWidth="2.5" opacity="0.65" />
      <path d="M794,230 C690,240 635,320 655,405 C675,485 745,500 794,485" fill="none" stroke={s.primary} strokeWidth="1.5" opacity="0.45" />
      <path d="M110,1123 C140,1010 340,985 495,1123 Z" fill={tint} />
      <path d="M680,0 C695,60 735,95 794,110" fill="none" stroke={s.primary} strokeWidth="4" opacity="0.8" />
    </svg>
  );
  return <SidebarTimeline cv={cv} s={s} keys={keys} lightSidebar decor={decor} photoWrapClass="cv-sage-photo" />;
}

/** Espresso Gold Arch – deep espresso sidebar, arched photo, gold top banner and chevron headings. */
export function ArchHeader({ cv, s, keys }) {
  const p = cv.personal;
  const sideDark = isDark(s.sidebar);
  const bannerDark = isDark(s.primary);
  const chevron = (
    <span className="cv-chev" aria-hidden="true">
      <ChevronRight size={13} color={bannerDark ? '#ffffff' : s.heading} strokeWidth={3} />
    </span>
  );
  const mainKeys = keys.filter((k) => k !== 'summary');
  const hasSummary = keys.includes('summary');

  if (!s.two) {
    return (
      <>
        <header className="cv-arch-single" style={{ background: s.primary, color: bannerDark ? '#ffffff' : s.heading }}>
          {p.photo && s.showPhoto && (
            <Photo p={p} s={s} size={110} radius="999px 999px 4px 4px" style={{ width: 98, height: 118, border: '3px solid #fff' }} />
          )}
          <div style={{ flex: 1 }}>
            <h1 className="cv-name">{p.fullName || 'Your Name'}</h1>
            {p.title && <span className="cv-role-badge">{p.title}</span>}
            <Contact p={p} s={s} iconColor={bannerDark ? '#ffffff' : s.heading} />
          </div>
        </header>
        <div className="cv-pad cv-grow">
          {keys.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={s.showIcons ? chevron : null} opts={{ skillStyle: 'comma' }} />)}
        </div>
      </>
    );
  }

  const right = s.sidebarPosition === 'right';
  const aside = (
    <aside className={`cv-aside ${sideDark ? '' : 'light'}`}>
      {p.photo && s.showPhoto && (
        <div className="cv-arch-photo-wrap">
          <Photo p={p} s={s} size={160} radius="999px 999px 4px 4px" style={{ width: 150, height: 184 }} />
        </div>
      )}
      {hasSummary && <Section k="summary" cv={cv} s={s} opts={{ narrow: true }} />}
      <section className="cv-section">
        <h2 className="cv-h cv-block" data-keep-next="true"><span>Contact Me</span></h2>
        <Contact p={p} s={s} stack iconColor={sideDark ? '#ffffff' : s.heading} />
      </section>
      <span className="cv-geo v1" />
      <span className="cv-geo v2" />
      <span className="cv-geo h1" />
      <span className="cv-geo h2" />
    </aside>
  );

  return (
    <div className="cv-sb" style={{ gridTemplateColumns: right ? 'minmax(0,1fr) 35%' : '35% minmax(0,1fr)' }}>
      {!right && aside}
      <main className="cv-main-col">
        <header className="cv-arch-banner" style={{ color: bannerDark ? '#ffffff' : s.heading }}>
          <span className="cv-geo top-h1" />
          <span className="cv-geo top-h2" />
          <span className="cv-geo top-v1" />
          <h1 className="cv-name">{p.fullName || 'Your Name'}</h1>
          {p.title && <span className="cv-role-badge">{p.title}</span>}
        </header>
        <div className="cv-main-body">
          {mainKeys.map((k) => <Section key={k} k={k} cv={cv} s={s} icon={s.showIcons ? chevron : null} opts={{ skillStyle: 'comma', datePos: 'below' }} />)}
        </div>
      </main>
      {right && aside}
    </div>
  );
}
