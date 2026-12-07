/** Guest drafts live in localStorage until the user signs up and saves them to their account. */
const DRAFT_KEY = 'cvcraft_draft';
const IMPORTED_KEY = 'cvcraft_imported';
const PENDING_KEY = 'cvcraft_pending_save';
const PENDING_DOWNLOAD_KEY = 'cvcraft_pending_download';

const safe = (fn, fallback = null) => { try { return fn(); } catch { return fallback; } };

export const draftStore = {
  load: () => safe(() => JSON.parse(localStorage.getItem(DRAFT_KEY))),
  save: (cv) => safe(() => { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...cv, savedAt: Date.now() })); return true; }, false),
  clear: () => safe(() => localStorage.removeItem(DRAFT_KEY)),
};

export const importedStore = {
  load: () => safe(() => JSON.parse(sessionStorage.getItem(IMPORTED_KEY))),
  save: (cv) => safe(() => { sessionStorage.setItem(IMPORTED_KEY, JSON.stringify(cv)); return true; }, false),
  clear: () => safe(() => sessionStorage.removeItem(IMPORTED_KEY)),
};

export const pendingSave = {
  set: () => safe(() => localStorage.setItem(PENDING_KEY, '1')),
  take: () => safe(() => { const v = localStorage.getItem(PENDING_KEY) === '1'; localStorage.removeItem(PENDING_KEY); return v; }, false),
};

export const pendingDownload = {
  set: (kind = 'pdf') => safe(() => localStorage.setItem(PENDING_DOWNLOAD_KEY, kind)),
  take: () => safe(() => { const v = localStorage.getItem(PENDING_DOWNLOAD_KEY); localStorage.removeItem(PENDING_DOWNLOAD_KEY); return v; }, null),
};
