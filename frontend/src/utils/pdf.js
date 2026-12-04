import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { PAGE_H, PAGE_W, TOP_PAD, computePageBreaks } from './pageBreaks';
import { withRenderedCV } from './renderOffscreen';
import { safeFileName, formatMonth, formatRange, toLines, cleanUrl } from './format';
import { resolveStyle, sectionTitle, visibleSections } from '../templates/cvModel';
import { contactItems } from '../templates/parts';
import { ADDITIONAL_FIELDS } from './cvSchema';

const SCALE = 3; // ≈288–300 dpi – HD text & crisp profile photos

/** Adds clickable link annotations on top of the image so URLs stay clickable in the PDF. */
function addLinks(pdf, root, breaks, pageIndexOf, ptPerPx) {
  const rect = root.getBoundingClientRect();
  root.querySelectorAll('a[href]').forEach((a) => {
    const r = a.getBoundingClientRect();
    const top = r.top - rect.top;
    const page = pageIndexOf(top);
    const offset = page === 0 ? 0 : TOP_PAD;
    const y = top - breaks[page] + offset;
    if (y < 0 || y > PAGE_H) return;
    pdf.setPage(page + 1);
    pdf.link((r.left - rect.left) * ptPerPx, y * ptPerPx, r.width * ptPerPx, r.height * ptPerPx, { url: a.href });
  });
}

/** High-fidelity PDF: pixel-identical to the preview, A4, multi-page with smart page breaks. */
export async function downloadDesignPdf({ cv, template, fileName }) {
  return withRenderedCV({ cv, template }, async (root) => {
    const { breaks, total } = computePageBreaks(root);
    const canvas = await html2canvas(root, { scale: SCALE, useCORS: true, backgroundColor: null, logging: false, width: PAGE_W, windowWidth: PAGE_W });
    const ratio = canvas.width / PAGE_W;
    const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();

    breaks.forEach((start, i) => {
      const isLast = i === breaks.length - 1;
      const offset = i === 0 ? 0 : TOP_PAD;
      const end = isLast ? Math.min(total, start + PAGE_H - offset) : breaks[i + 1];
      const sliceH = Math.max(1, end - start);
      const page = document.createElement('canvas');
      page.width = Math.round(PAGE_W * ratio);
      page.height = Math.round(PAGE_H * ratio);
      const ctx = page.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, page.width, page.height);
      const sy = Math.round(start * ratio);
      const sh = Math.round(sliceH * ratio);
      ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, Math.round(offset * ratio), page.width, sh);
      // Extend backgrounds (e.g. coloured sidebars) into the added top margin and leftover space
      if (offset) ctx.drawImage(canvas, 0, sy, canvas.width, 1, 0, 0, page.width, Math.round(offset * ratio));
      const filled = offset + sliceH;
      if (filled < PAGE_H) ctx.drawImage(canvas, 0, Math.max(0, sy + sh - 1), canvas.width, 1, 0, Math.round(filled * ratio), page.width, page.height - Math.round(filled * ratio));
      if (i > 0) pdf.addPage();
      pdf.addImage(page.toDataURL('image/jpeg', 0.97), 'JPEG', 0, 0, pw, ph, undefined, 'MEDIUM');
    });

    const pageIndexOf = (y) => { let idx = 0; breaks.forEach((b, i) => { if (y >= b) idx = i; }); return idx; };
    addLinks(pdf, root, breaks, pageIndexOf, pw / PAGE_W);
    pdf.setProperties({ title: `${cv.personal?.fullName || 'CV'} – CV`, author: cv.personal?.fullName || '', creator: 'CVCraft', subject: cv.personal?.title || 'Curriculum Vitae' });
    pdf.save(`${safeFileName(cv.personal?.fullName || cv.title)}_CV.pdf`.replace('_CV_CV', '_CV'));
    return { pages: breaks.length, fileName };
  });
}

/**
 * ATS-friendly PDF: real selectable text, standard fonts, single column,
 * no images or graphics – parses cleanly in applicant tracking systems.
 */
export function downloadAtsPdf({ cv, template }) {
  const s = resolveStyle(template, cv.customization);
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  const M = 54;
  const maxW = W - M * 2;
  let y = M;

  const ensure = (h) => { if (y + h > H - M) { pdf.addPage(); y = M; } };
  const text = (str, { size = 10.5, bold = false, gap = 3, indent = 0, color = 20 } = {}) => {
    if (!str) return;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(size);
    pdf.setTextColor(color);
    const lines = pdf.splitTextToSize(String(str), maxW - indent);
    const lh = size * 1.32;
    lines.forEach((line) => { ensure(lh); pdf.text(line, M + indent, y + size); y += lh; });
    y += gap;
  };
  const row = (left, right, { bold = true, size = 10.5 } = {}) => {
    pdf.setFontSize(size);
    pdf.setFont('helvetica', 'normal');
    const rw = right ? pdf.getTextWidth(right) + 10 : 0;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = pdf.splitTextToSize(left || '', maxW - rw);
    ensure(size * 1.32 * lines.length);
    lines.forEach((line, i) => {
      pdf.setFont('helvetica', bold ? 'bold' : 'normal');
      pdf.setTextColor(20);
      pdf.text(line, M, y + size);
      if (i === 0 && right) { pdf.setFont('helvetica', 'normal'); pdf.setTextColor(70); pdf.text(right, W - M, y + size, { align: 'right' }); }
      y += size * 1.32;
    });
  };
  const bullets = (str) => toLines(str).forEach((l) => {
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(10.5);
    const lines = pdf.splitTextToSize(l, maxW - 14);
    lines.forEach((line, i) => { ensure(14); if (i === 0) pdf.text('•', M + 3, y + 10.5); pdf.text(line, M + 14, y + 10.5); y += 13.9; });
  });
  const heading = (title) => {
    ensure(40);
    y += 8;
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12); pdf.setTextColor(0);
    pdf.text(title.toUpperCase(), M, y + 12);
    y += 16;
    pdf.setDrawColor(0); pdf.setLineWidth(0.8); pdf.line(M, y, W - M, y);
    y += 7;
  };

  const p = cv.personal || {};
  text(p.fullName || 'Your Name', { size: 20, bold: true, gap: 2, color: 0 });
  text(p.title, { size: 12, gap: 4, color: 40 });
  text(contactItems(p).map((c) => c.text).join('  |  '), { size: 9.5, gap: 6, color: 50 });

  visibleSections(cv, s).forEach((k) => {
    heading(sectionTitle(s, k));
    switch (k) {
      case 'summary':
        text(cv.summary.introduction, { bold: true });
        text(cv.summary.professionalSummary);
        if (cv.summary.careerObjective) text(`Objective: ${cv.summary.careerObjective}`);
        break;
      case 'experience':
        cv.experience.filter((e) => e.jobTitle || e.company).forEach((e) => {
          row(e.jobTitle, formatRange(e.startDate, e.endDate, e.current));
          text([e.company, e.location, e.employmentType].filter(Boolean).join(', '), { gap: 1, color: 50 });
          bullets(e.responsibilities);
          if (toLines(e.achievements).length) { text('Key achievements:', { bold: true, size: 10, gap: 0 }); bullets(e.achievements); }
          y += 5;
        });
        break;
      case 'education':
        cv.education.filter((e) => e.degree || e.institution).forEach((e) => {
          row([e.degree, e.field].filter(Boolean).join(' in '), [e.startYear, e.endYear].filter(Boolean).join(' – '));
          text([e.institution, e.grade].filter(Boolean).join(', '), { gap: 1, color: 50 });
          text(e.description);
          y += 3;
        });
        break;
      case 'skills':
        [['technical', 'Technical'], ['professional', 'Professional'], ['soft', 'Soft Skills']].forEach(([g, label]) => {
          const list = (cv.skills[g] || []).filter((x) => x.name);
          if (list.length) text(`${label}: ${list.map((x) => x.name).join(', ')}`);
        });
        break;
      case 'projects':
        cv.projects.filter((x) => x.name || x.description).forEach((x) => {
          row(x.name, '');
          text([x.technologies, cleanUrl(x.url), cleanUrl(x.github)].filter(Boolean).join('  |  '), { size: 9.5, gap: 1, color: 50 });
          text(x.description);
          if (x.metric) text(`Result: ${x.metric}`);
          y += 3;
        });
        break;
      case 'certifications':
        cv.certifications.filter((c) => c.name).forEach((c) => row(`${c.name}${c.issuer ? ` – ${c.issuer}` : ''}`, formatMonth(c.issueDate), { bold: false }));
        break;
      case 'languages':
        text(cv.languages.filter((l) => l.name).map((l) => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(', '));
        break;
      case 'hobbies':
        text((cv.additional.hobbies || []).map((h) => h.name).filter(Boolean).join(', '));
        break;
      case 'references':
        (cv.additional.references || []).filter((r) => r.name).forEach((r) => text([r.name, r.position, r.company, r.email, r.phone].filter(Boolean).join(', ')));
        break;
      default:
        if (!ADDITIONAL_FIELDS[k]) break;
        (cv.additional[k] || []).forEach((e) => {
          const title = e.title || e.role || e.name;
          if (!title) return;
          const date = e.date ? formatMonth(e.date) : e.since ? `Since ${formatMonth(e.since)}` : formatRange(e.startDate, e.endDate);
          row(title, date);
          text([e.issuer, e.organization, e.company, e.publisher].filter(Boolean).join(', '), { gap: 1, color: 50 });
          if (k === 'internships') bullets(e.description); else text(e.description);
        });
    }
  });

  pdf.setProperties({ title: `${p.fullName || 'CV'} – CV (ATS)`, author: p.fullName || '', creator: 'CVCraft' });
  pdf.save(`${safeFileName(p.fullName || cv.title)}_CV_ATS.pdf`);
}

/** Prints the CV using the browser print dialog (also allows "Save as PDF"). */
export function printCV({ cv, template }) {
  return withRenderedCV({ cv, template, containerId: 'print-root', visible: true }, () => new Promise((resolve) => {
    const done = () => { window.removeEventListener('afterprint', done); resolve(); };
    window.addEventListener('afterprint', done);
    window.print();
    setTimeout(done, 1500); // some browsers don't fire afterprint
  }));
}
