# CVCraft – Frontend

React 18 + Vite + Tailwind CSS + React Router + Axios + Context API + React Hook Form + jsPDF/html2canvas.

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## Key folders
- `src/services/` – every API call (axios instance in `api.js` adds the JWT and normalises errors).
- `src/templates/` – `CVRenderer` and 13 layout renderers. The **same renderer** is used for the live preview, thumbnails, print and PDF export, so downloads always match the preview.
- `src/utils/pageBreaks.js` – A4 pagination that never splits a `.cv-block`; shared by the preview and the PDF.
- `src/utils/pdf.js` – design PDF (high-resolution, multi-page, clickable links), ATS PDF (real text) and print.
- `src/pages/Builder.jsx` – builder state, autosave (server for signed-in users, localStorage for guests) and actions.
- `src/utils/siteContent.js` – landing page copy (replace placeholder testimonials before launch).

## Adding a template
Admins can add templates from **Admin → Templates** by choosing one of the 13 layout renderers plus colours, fonts and columns. To create a brand-new layout, add a component in `src/templates/layouts/`, register it in `CVRenderer.jsx` and `LAYOUT_LABELS`, and add its key to `TEMPLATE_LAYOUTS` in `backend/models/Template.js`.

Deployment: see the root `README.md` (Vercel, `VITE_API_URL`; `vercel.json` provides SPA rewrites).
