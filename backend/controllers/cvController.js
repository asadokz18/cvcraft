import CV from '../models/CV.js';
import Template from '../models/Template.js';
import Category from '../models/Category.js';
import Settings from '../models/Settings.js';
import { ApiError, asyncHandler, escapeRegex, pick, sendSuccess } from '../utils/helper.js';

const EDITABLE = ['title', 'category', 'template', 'personal', 'summary', 'experience', 'education', 'skills', 'projects',
  'certifications', 'languages', 'additional', 'enabledSections', 'customization'];

/** Ownership check – admins may read any CV, users only their own. */
const findOwnedCV = async (req, { allowAdmin = false } = {}) => {
  const cv = await CV.findById(req.params.id);
  if (!cv) throw new ApiError(404, 'CV not found');
  const isOwner = cv.user.toString() === req.user._id.toString();
  if (!isOwner && !(allowAdmin && req.user.role === 'admin')) throw new ApiError(403, 'You do not have access to this CV');
  return cv;
};

/** Validates category/template slugs and premium access. */
const assertSelections = async (req, { category, template }) => {
  if (category && !(await Category.exists({ slug: category }))) throw new ApiError(400, 'Unknown category');
  if (template) {
    const tpl = await Template.findOne({ slug: template, isActive: true });
    if (!tpl) throw new ApiError(400, 'Unknown or inactive template');
    const settings = await Settings.getSingleton();
    if (settings.monetizationEnabled && tpl.isPremium && req.user.plan !== 'premium' && req.user.role !== 'admin') {
      throw new ApiError(402, `"${tpl.name}" is a premium template. Upgrade your plan to use it.`);
    }
    return tpl;
  }
  return null;
};

// POST /api/cvs
export const createCV = asyncHandler(async (req, res) => {
  const data = pick(req.body, EDITABLE);
  const tpl = await assertSelections(req, data);
  const count = await CV.countDocuments({ user: req.user._id });
  if (count >= 50) throw new ApiError(400, 'You have reached the maximum of 50 CVs. Delete an old CV to create a new one.');
  const cv = await CV.create({ ...data, title: data.title || 'Untitled CV', user: req.user._id, lastEditedAt: new Date() });
  if (tpl) await Template.updateOne({ _id: tpl._id }, { $inc: { usageCount: 1 } });
  sendSuccess(res, { cv }, 201, 'CV saved.');
});

// GET /api/cvs?search=&sort=
export const getMyCVs = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.search) filter.title = { $regex: escapeRegex(req.query.search), $options: 'i' };
  const sort = req.query.sort === 'created' ? { createdAt: -1 } : req.query.sort === 'title' ? { title: 1 } : { updatedAt: -1 };
  const cvs = await CV.find(filter).sort(sort).limit(100);
  sendSuccess(res, { cvs, count: cvs.length });
});

// GET /api/cvs/:id
export const getCV = asyncHandler(async (req, res) => {
  const cv = await findOwnedCV(req, { allowAdmin: true });
  sendSuccess(res, { cv });
});

// PUT /api/cvs/:id
export const updateCV = asyncHandler(async (req, res) => {
  const cv = await findOwnedCV(req);
  const data = pick(req.body, EDITABLE);
  const changedTemplate = data.template && data.template !== cv.template;
  await assertSelections(req, { category: data.category !== cv.category ? data.category : undefined, template: changedTemplate ? data.template : undefined });
  Object.entries(data).forEach(([k, v]) => {
    cv.set(k, v);
    cv.markModified(k);
  });
  cv.lastEditedAt = new Date();
  await cv.save();
  if (changedTemplate) await Template.updateOne({ slug: data.template }, { $inc: { usageCount: 1 } });
  sendSuccess(res, { cv }, 200, 'CV updated.');
});

// DELETE /api/cvs/:id
export const deleteCV = asyncHandler(async (req, res) => {
  const cv = await findOwnedCV(req);
  await cv.deleteOne();
  sendSuccess(res, { id: cv._id }, 200, 'CV deleted.');
});

// POST /api/cvs/:id/duplicate
export const duplicateCV = asyncHandler(async (req, res) => {
  const cv = await findOwnedCV(req);
  const copy = cv.toObject();
  ['_id', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete copy[k]);
  const duplicate = await CV.create({ ...copy, title: `${cv.title} (Copy)`.slice(0, 100), downloads: 0, lastEditedAt: new Date() });
  sendSuccess(res, { cv: duplicate }, 201, 'CV duplicated.');
});

// POST /api/cvs/:id/download – tracks a PDF download
export const trackCVDownload = asyncHandler(async (req, res) => {
  const cv = await findOwnedCV(req);
  cv.downloads += 1;
  await cv.save({ timestamps: false });
  await Settings.updateOne({ key: 'global' }, { $inc: { totalDownloads: 1 } }, { upsert: true });
  sendSuccess(res, { downloads: cv.downloads });
});
