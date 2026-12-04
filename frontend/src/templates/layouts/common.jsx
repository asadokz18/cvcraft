import { Section } from '../parts';
import { splitSections } from '../cvModel';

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
