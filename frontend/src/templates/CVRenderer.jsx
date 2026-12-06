import { forwardRef, memo } from 'react';
import './cv.css';
import { Ats, Academic, Classic, Compact, Elegant, Minimal, Modern } from './layouts/basic';
import { Executive, Sidebar, TwoColumn } from './layouts/split';
import { Creative, Developer, Timeline } from './layouts/bold';
import { ArchHeader, CurvedSidebar, PillSidebar, SageOrganic } from './layouts/showcase';
import { cssVars, resolveStyle, visibleSections } from './cvModel';

const RENDERERS = {
  modern: Modern, classic: Classic, elegant: Elegant, minimal: Minimal, sidebar: Sidebar, twocolumn: TwoColumn, ats: Ats,
  creative: Creative, executive: Executive, timeline: Timeline, compact: Compact, academic: Academic, developer: Developer,
  'pill-sidebar': PillSidebar, 'curved-sidebar': CurvedSidebar, 'sage-organic': SageOrganic, 'arch-header': ArchHeader,
};

/**
 * Renders a CV at true A4 size (794px wide). The same component is used for the live
 * preview, thumbnails, printing and PDF export, so the download always matches the preview.
 */
const CVRenderer = forwardRef(({ cv, template, className = '', style }, ref) => {
  const s = resolveStyle(template, cv.customization);
  const keys = visibleSections(cv, s);
  const Layout = RENDERERS[s.layout] || Modern;
  return (
    <div ref={ref} className={`cv-page cv-l-${RENDERERS[s.layout] ? s.layout : 'modern'} ${className}`} style={{ ...cssVars(s), ...style }} data-cv-root="true">
      <Layout cv={cv} s={s} keys={keys} />
    </div>
  );
});

export default memo(CVRenderer);
