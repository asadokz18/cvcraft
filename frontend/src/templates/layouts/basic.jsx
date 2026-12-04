import { Contact, NameBlock, Photo, Section } from '../parts';
import { Body } from './common';

/** Modern Professional – coloured header band. */
export function Modern({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <>
      <header className="cv-hdr">
        <div style={{ flex: 1 }}>
          <NameBlock p={p} />
          <Contact p={p} s={s} iconColor="#ffffff" />
        </div>
        <Photo p={p} s={s} size={104} />
      </header>
      <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
        <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags' }} sideOpts={{ skillStyle: 'bars' }} />
      </div>
    </>
  );
}

/** Classic Professional / Simple Black & White – serif-friendly, ruled headings. */
export function Classic({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <div>
          <NameBlock p={p} />
          <Contact p={p} s={s} iconColor={s.primary} className="cv-p" />
        </div>
        <Photo p={p} s={s} size={92} />
      </header>
      <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'comma' }} sideOpts={{ skillStyle: 'tags', levelText: false }} />
    </div>
  );
}

/** Elegant – centred, refined dividers. */
export function Elegant({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <Photo p={p} s={s} size={90} />
        <NameBlock p={p} />
        <Contact p={p} s={s} iconColor={s.primary} />
      </header>
      <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags' }} />
    </div>
  );
}

/** Minimalist – labels in a left column, lots of white space. */
export function Minimal({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <Photo p={p} s={s} size={78} />
          <NameBlock p={p} />
        </div>
        <Contact p={p} s={{ ...s, showIcons: false }} />
      </header>
      {s.two
        ? <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'tags' }} />
        : keys.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={{ labelColumn: true, skillStyle: 'tags', levelText: false }} />)}
    </div>
  );
}

/** ATS-Friendly – single column, no graphics, standard headings. */
export function Ats({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow">
      <header className="cv-hdr">
        <NameBlock p={p} />
        <Contact p={p} s={s} separator="|" />
      </header>
      {keys.map((k) => <Section key={k} k={k} cv={cv} s={s} opts={{ skillStyle: 'comma' }} />)}
    </div>
  );
}

/** Compact – dense layout for long careers. */
export function Compact({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <Photo p={p} s={s} size={64} radius={8} />
          <NameBlock p={p} />
        </div>
        <Contact p={p} s={s} iconColor={s.primary} />
      </header>
      <Body cv={cv} s={{ ...s, two: s.two }} keys={keys} opts={{ skillStyle: 'comma' }} sideOpts={{ skillStyle: 'comma' }} sideWidth="30%" />
    </div>
  );
}

/** Academic – centred serif header, numbered publications. */
export function Academic({ cv, s, keys }) {
  const p = cv.personal;
  return (
    <div className="cv-pad cv-grow" style={{ display: 'flex', flexDirection: 'column' }}>
      <header className="cv-hdr">
        <NameBlock p={p} />
        <Contact p={p} s={{ ...s, showIcons: false }} separator="·" />
      </header>
      <Body cv={cv} s={s} keys={keys} opts={{ skillStyle: 'comma', datePos: 'right' }} />
    </div>
  );
}
