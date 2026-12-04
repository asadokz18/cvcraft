import { Contact, NameBlock, Photo, Section } from '../parts';
import { splitSections } from '../cvModel';
import { isDark } from '../../utils/format';
import { Body } from './common';

/** Modern Sidebar / Tech Professional / Designer Creative – coloured side column. */
export function Sidebar({ cv, s, keys }) {
  const p = cv.personal;
  const dark = isDark(s.sidebar);
  const iconColor = dark ? '#ffffff' : s.primary;
  if (!s.two) {
    return (
      <>
        <header className="cv-band">
          <Photo p={p} s={s} size={96} />
          <div style={{ flex: 1 }}>
            <NameBlock p={p} />
            <Contact p={p} s={s} iconColor={iconColor} />
          </div>
        </header>
        <div className="cv-pad cv-grow">
          {keys.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={{ skillStyle: 'tags' }} className="cv-main" />)}
        </div>
      </>
    );
  }
  const { main, side } = splitSections(keys);
  const right = s.sidebarPosition === 'right';
  const aside = (
    <aside className={`cv-aside ${dark ? '' : 'light'}`}>
      {p.photo && s.showPhoto && <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}><Photo p={p} s={s} size={right ? 132 : 118} /></div>}
      <section className="cv-section">
        <h2 className="cv-h cv-block" data-keep-next="true">Contact</h2>
        <Contact p={p} s={s} stack iconColor={iconColor} />
      </section>
      {side.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={{ narrow: true, skillStyle: 'bars' }} />)}
    </aside>
  );
  return (
    <div className="cv-sb" style={{ gridTemplateColumns: right ? 'minmax(0,1fr) 34%' : '34% minmax(0,1fr)' }}>
      {!right && aside}
      <main className="cv-main" style={right ? { padding: 'var(--cv-m) 30px var(--cv-m) var(--cv-m)' } : undefined}>
        <header className="cv-mainhdr"><NameBlock p={p} /></header>
        {main.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={{ skillStyle: 'tags' }} />)}
      </main>
      {right && aside}
    </div>
  );
}

/** Professional Two-Column / Corporate – header with stacked contact, tinted side panel. */
export function TwoColumn({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Photo p={p} s={s} size={88} />
          <NameBlock p={p} />
        </div>
        <Contact p={p} s={s} stack iconColor={s.primary} />
      </header>
      <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags' }} sideOpts={{ skillStyle: 'dots' }} sideClass="cv-side" sideWidth="33%" />
    </div>
  );
}

/** Executive / Experienced Professional – dark header with accent rule. */
export function Executive({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <>
      <header className="cv-hdr">
        <Photo p={p} s={s} size={110} />
        <div style={{ flex: 1 }}>
          <NameBlock p={p} />
          <Contact p={p} s={s} iconColor={s.primary} />
        </div>
      </header>
      <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
        <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags' }} sideOpts={{ skillStyle: 'bars' }} />
      </div>
    </>
  );
}
