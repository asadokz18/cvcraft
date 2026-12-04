import Template, { TEMPLATE_LAYOUTS } from '../models/Template.js';
import CV from '../models/CV.js';
import { ApiError, asyncHandler, escapeRegex, isObjectId, pick, sendSuccess, slugify } from '../utils/helper.js';

const FIELDS = ['name', 'description', 'style', 'layout', 'columns', 'categories', 'tags', 'isPremium', 'isActive', 'isAtsFriendly', 'isFeatured', 'defaults', 'order'];
const findByIdOrSlug = (id) => (isObjectId(id) ? Template.findById(id) : Template.findOne({ slug: id }));

const assertLayout = (layout) => {
  if (layout && !TEMPLATE_LAYOUTS.includes(layout)) throw new ApiError(400, `Layout must be one of: ${TEMPLATE_LAYOUTS.join(', ')}`);
};

// GET /api/templates?category=&style=&search=&ats=true&premium=free|premium&featured=true
export const getTemplates = asyncHandler(async (req, res) => {
  const { category, style, search, ats, premium, featured, all } = req.query;
  const filter = {};
  if (!(all === 'true' && req.user?.role === 'admin')) filter.isActive = true;
  if (category) filter.$or = [{ categories: { $size: 0 } }, { categories: category }];
  if (style) filter.style = style;
  if (ats === 'true') filter.isAtsFriendly = true;
  if (featured === 'true') filter.isFeatured = true;
  if (premium === 'free') filter.isPremium = false;
  if (premium === 'premium') filter.isPremium = true;
  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$and = [{ $or: [{ name: rx }, { description: rx }, { style: rx }] }];
  }
  const templates = await Template.find(filter).sort({ order: 1, createdAt: 1 });
  const styles = await Template.distinct('style', { isActive: true });
  sendSuccess(res, { templates, styles, layouts: TEMPLATE_LAYOUTS, count: templates.length });
});

// GET /api/templates/:id (id or slug)
export const getTemplate = asyncHandler(async (req, res) => {
  const template = await findByIdOrSlug(req.params.id);
  if (!template || (!template.isActive && req.user?.role !== 'admin')) throw new ApiError(404, 'Template not found');
  sendSuccess(res, { template });
});

// POST /api/templates (admin)
export const createTemplate = asyncHandler(async (req, res) => {
  const data = pick(req.body, FIELDS);
  assertLayout(data.layout);
  const slug = slugify(req.body.slug || data.name);
  if (await Template.exists({ slug })) throw new ApiError(409, 'A template with this name already exists');
  if (data.columns === undefined) data.columns = ['sidebar', 'twocolumn'].includes(data.layout) ? 2 : 1;
  const last = await Template.findOne().sort({ order: -1 });
  const template = await Template.create({ ...data, slug, order: data.order ?? (last?.order || 0) + 1 });
  sendSuccess(res, { template }, 201, 'Template created.');
});

// PUT /api/templates/:id (admin)
export const updateTemplate = asyncHandler(async (req, res) => {
  const template = await findByIdOrSlug(req.params.id);
  if (!template) throw new ApiError(404, 'Template not found');
  const data = pick(req.body, FIELDS);
  assertLayout(data.layout);
  if (data.defaults) data.defaults = { ...template.defaults.toObject(), ...data.defaults };
  template.set(data);
  await template.save();
  sendSuccess(res, { template }, 200, 'Template updated.');
});

// DELETE /api/templates/:id (admin)
export const deleteTemplate = asyncHandler(async (req, res) => {
  const template = await findByIdOrSlug(req.params.id);
  if (!template) throw new ApiError(404, 'Template not found');
  if ((await Template.countDocuments({ isActive: true })) <= 1 && template.isActive) throw new ApiError(400, 'At least one active template is required.');
  // CVs using a deleted template are moved to the first active template so they keep working
  const fallback = await Template.findOne({ _id: { $ne: template._id }, isActive: true }).sort({ order: 1 });
  const moved = await CV.updateMany({ template: template.slug }, { $set: { template: fallback.slug } });
  await template.deleteOne();
  sendSuccess(res, { id: template._id, movedCVs: moved.modifiedCount }, 200, 'Template deleted.');
});
