import Settings from '../models/Settings.js';
import { asyncHandler, sendSuccess } from '../utils/helper.js';

// GET /api/settings – public website settings
export const getPublicSettings = asyncHandler(async (_req, res) => {
  const s = await Settings.getSingleton();
  sendSuccess(res, {
    settings: {
      siteName: s.siteName, tagline: s.tagline, supportEmail: s.supportEmail, announcement: s.announcement,
      monetizationEnabled: s.monetizationEnabled, allowGuestBuilder: s.allowGuestBuilder,
      allowRegistration: s.allowRegistration, aiSuggestionsEnabled: s.aiSuggestionsEnabled,
    },
  });
});

// POST /api/stats/download – counts downloads by guests (signed-in users use /cvs/:id/download)
export const trackGuestDownload = asyncHandler(async (_req, res) => {
  await Settings.updateOne({ key: 'global' }, { $inc: { totalDownloads: 1 } }, { upsert: true });
  sendSuccess(res, {});
});

// GET /api/stats/public – numbers shown on the landing page
export const getPublicStats = asyncHandler(async (_req, res) => {
  const { default: CV } = await import('../models/CV.js');
  const { default: Template } = await import('../models/Template.js');
  const { default: Category } = await import('../models/Category.js');
  const [cvs, templates, categories, s] = await Promise.all([CV.estimatedDocumentCount(), Template.countDocuments({ isActive: true }), Category.countDocuments({ isActive: true }), Settings.getSingleton()]);
  sendSuccess(res, { stats: { cvs, templates, categories, downloads: s.totalDownloads } });
});
