import Category from '../models/Category.js';
import CV from '../models/CV.js';
import { ApiError, asyncHandler, escapeRegex, isObjectId, sendSuccess, slugify } from '../utils/helper.js';

const findByIdOrSlug = (id) => (isObjectId(id) ? Category.findById(id) : Category.findOne({ slug: id }));

// GET /api/categories?search=&group=&all=true(admin)
export const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (!(req.query.all === 'true' && req.user?.role === 'admin')) filter.isActive = true;
  if (req.query.group) filter.group = req.query.group;
  if (req.query.search) {
    const rx = { $regex: escapeRegex(req.query.search), $options: 'i' };
    filter.$or = [{ name: rx }, { description: rx }, { 'skills.technical': rx }];
  }
  const categories = await Category.find(filter).sort({ order: 1, name: 1 });
  sendSuccess(res, { categories, count: categories.length });
});

// GET /api/categories/:id (id or slug)
export const getCategory = asyncHandler(async (req, res) => {
  const category = await findByIdOrSlug(req.params.id);
  if (!category || (!category.isActive && req.user?.role !== 'admin')) throw new ApiError(404, 'Category not found');
  sendSuccess(res, { category });
});

// POST /api/categories (admin)
export const createCategory = asyncHandler(async (req, res) => {
  const slug = slugify(req.body.slug || req.body.name);
  if (await Category.exists({ slug })) throw new ApiError(409, 'A category with this name already exists');
  const last = await Category.findOne().sort({ order: -1 });
  const category = await Category.create({ ...req.body, slug, order: (last?.order || 0) + 1 });
  sendSuccess(res, { category }, 201, 'Category created.');
});

// PUT /api/categories/:id (admin)
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await findByIdOrSlug(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const { slug, _id, ...updates } = req.body; // slug is immutable – existing CVs reference it
  category.set(updates);
  await category.save();
  sendSuccess(res, { category }, 200, 'Category updated.');
});

// DELETE /api/categories/:id (admin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await findByIdOrSlug(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const inUse = await CV.countDocuments({ category: category.slug });
  if (inUse > 0) throw new ApiError(400, `This category is used by ${inUse} CV(s). Deactivate it instead of deleting.`);
  await category.deleteOne();
  sendSuccess(res, { id: category._id }, 200, 'Category deleted.');
});
