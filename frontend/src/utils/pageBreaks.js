export const PAGE_W = 794; // A4 width in CSS px (96 dpi)
export const PAGE_H = 1123; // A4 height in CSS px
export const TOP_PAD = 40; // top margin added on continuation pages
export const BOTTOM_PAD = 36; // breathing room kept at the bottom of every page

/**
 * Finds page break positions that never cut through a `.cv-block` element
 * (a line, bullet, entry header…), and never separate a block marked
 * `data-keep-next` from the block after it. Works on scaled previews too.
 */
export function computePageBreaks(root) {
  const rect = root.getBoundingClientRect();
  const scale = rect.width / root.offsetWidth || 1;
  const total = root.offsetHeight;
  const blocks = [...root.querySelectorAll('.cv-block')]
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { top: (r.top - rect.top) / scale, bottom: (r.bottom - rect.top) / scale, keep: el.dataset.keepNext === 'true' };
    })
    .filter((b) => b.bottom - b.top > 0.5);

  const contentBottom = Math.min(total, Math.max(0, ...blocks.map((b) => b.bottom)) + 8);
  const spans = (y) => blocks.some((b) => b.top < y - 0.5 && b.bottom > y + 0.5);
  const candidates = [];
  blocks.forEach((b, i) => {
    if (i > 0 && blocks[i - 1].keep) return; // keep heading/entry header with what follows
    const y = Math.floor(b.top) - 2;
    if (y > 0 && !spans(y)) candidates.push(y);
  });
  candidates.sort((a, b) => a - b);

  const breaks = [0];
  let start = 0;
  let first = true;
  while (contentBottom - start > (first ? PAGE_H - BOTTOM_PAD : PAGE_H - TOP_PAD - BOTTOM_PAD)) {
    const limit = start + (first ? PAGE_H - BOTTOM_PAD : PAGE_H - TOP_PAD - BOTTOM_PAD);
    let best = null;
    for (const c of candidates) {
      if (c > start + 120 && c <= limit) best = c;
      if (c > limit) break;
    }
    if (best === null) best = limit; // a single block taller than a page – hard cut
    breaks.push(best);
    start = best;
    first = false;
    if (breaks.length > 30) break;
  }
  return { breaks, total, contentBottom, pages: breaks.length };
}
