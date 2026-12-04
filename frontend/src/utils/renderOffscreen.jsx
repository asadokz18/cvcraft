import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import CVRenderer from '../templates/CVRenderer';

const waitForImages = (el) => Promise.all(
  [...el.querySelectorAll('img')].map((img) => {
    if (img.complete && img.naturalWidth > 0) return img.decode ? img.decode().catch(() => {}) : null;
    return new Promise((res) => {
      img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}).finally(res) : res()), { once: true });
      img.addEventListener('error', res, { once: true });
    });
  })
);

/**
 * Renders a CV at 1:1 scale in a hidden container (for PDF capture and printing),
 * waits for fonts and images, then hands the element to `work`.
 */
export async function withRenderedCV({ cv, template, containerId, visible = false }, work) {
  const host = document.createElement('div');
  if (containerId) host.id = containerId;
  if (!visible) Object.assign(host.style, { position: 'fixed', left: '-10000px', top: '0', width: '794px', pointerEvents: 'none', zIndex: '-1' });
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(<CVRenderer cv={cv} template={template} />));
    const el = host.firstElementChild;
    await document.fonts?.ready;
    await waitForImages(el);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return await work(el);
  } finally {
    root.unmount();
    host.remove();
  }
}
