import User from '../models/User.js';
import CV from '../models/CV.js';
import Template from '../models/Template.js';
import Category from '../models/Category.js';
import Settings from '../models/Settings.js';
import { ApiError, asyncHandler, escapeRegex, paginate, pick, sendSuccess } from '../utils/helper.js';
import { deleteImage } from '../library/cloudinary.js';
import { sendTestEmail } from '../library/mailer.js';

// GET /api/admin/dashboard
export const getDashboard = asyncHandler(async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [totalUsers, verifiedUsers, premiumUsers, totalCVs, newUsers30, newCVs30, totalTemplates, premiumTemplates, totalCategories, settings,
    cvsByCategory, cvsByTemplate, recentUsers, recentCVs, signupsByDay] = await Promise.all([
      User.countDocuments(), User.countDocuments({ isVerified: true }), User.countDocuments({ plan: 'premium' }),
      CV.countDocuments(), User.countDocuments({ createdAt: { $gte: since } }), CV.countDocuments({ createdAt: { $gte: since } }),
      Template.countDocuments(), Template.countDocuments({ isPremium: true }), Category.countDocuments(), Settings.getSingleton(),
      CV.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
      CV.aggregate([{ $group: { _id: '$template', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
      User.find().sort({ createdAt: -1 }).limit(6),
      CV.find().sort({ updatedAt: -1 }).limit(6).populate('user', 'name email').select('title category template updatedAt user downloads'),
      User.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);
  sendSuccess(res, {
    stats: {
      totalUsers, verifiedUsers, premiumUsers, totalCVs, newUsers30, newCVs30,
      totalDownloads: settings.totalDownloads, totalTemplates, premiumTemplates, totalCategories,
    },
    cvsByCategory, cvsByTemplate, recentUsers, recentCVs, signupsByDay,
  });
});

// GET /api/admin/users?search=&role=&page=
export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.plan) filter.plan = req.query.plan;
  if (req.query.search) {
    const rx = { $regex: escapeRegex(req.query.search), $options: 'i' };
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), User.countDocuments(filter)]);
  const counts = await CV.aggregate([{ $match: { user: { $in: users.map((u) => u._id) } } }, { $group: { _id: '$user', count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
  const safe = users.map(({ password, tokenVersion, verificationToken, resetPasswordToken, ...u }) => ({ ...u, cvCount: countMap[u._id.toString()] || 0 }));
  sendSuccess(res, { users: safe, total, page, pages: Math.ceil(total / limit) || 1 });
});

// PUT /api/admin/users/:id – change role, plan, active status, verification
export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const updates = pick(req.body, ['role', 'plan', 'isActive', 'isVerified']);
  if (updates.role && !['user', 'admin'].includes(updates.role)) throw new ApiError(400, 'Invalid role');
  if (updates.plan && !['free', 'premium'].includes(updates.plan)) throw new ApiError(400, 'Invalid plan');
  const self = user._id.equals(req.user._id);
  if (self && (updates.role === 'user' || updates.isActive === false)) throw new ApiError(400, 'You cannot demote or suspend your own account.');
  if (updates.isActive === false) user.tokenVersion = (user.tokenVersion || 0) + 1; // force sign-out
  user.set(updates);
  await user.save({ validateBeforeSave: false });
  sendSuccess(res, { user }, 200, 'User updated.');
});

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user._id.equals(req.user._id)) throw new ApiError(400, 'You cannot delete your own account from the admin panel.');
  await deleteImage(user.avatar?.publicId);
  const { deletedCount } = await CV.deleteMany({ user: user._id });
  await user.deleteOne();
  sendSuccess(res, { id: user._id, deletedCVs: deletedCount }, 200, 'User deleted.');
});

// GET /api/admin/cvs?search=&category=&page=
export const getAllCVs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.template) filter.template = req.query.template;
  if (req.query.search) filter.title = { $regex: escapeRegex(req.query.search), $options: 'i' };
  const [cvs, total] = await Promise.all([
    CV.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).populate('user', 'name email')
      .select('title category template user downloads createdAt updatedAt personal.fullName'),
    CV.countDocuments(filter),
  ]);
  sendSuccess(res, { cvs, total, page, pages: Math.ceil(total / limit) || 1 });
});

// DELETE /api/admin/cvs/:id
export const deleteAnyCV = asyncHandler(async (req, res) => {
  const cv = await CV.findByIdAndDelete(req.params.id);
  if (!cv) throw new ApiError(404, 'CV not found');
  sendSuccess(res, { id: cv._id }, 200, 'CV deleted.');
});

// GET /api/admin/templates – includes inactive templates and usage counts
export const getAllTemplates = asyncHandler(async (_req, res) => {
  const templates = await Template.find().sort({ order: 1 });
  sendSuccess(res, { templates, count: templates.length });
});

const formatAdminSettings = (s, adminEmail) => ({
  ...s,
  adminEmail,
  smtpHost: s.smtpHost || 'smtp.gmail.com',
  smtpPort: s.smtpPort || 587,
  smtpUser: s.smtpUser || '',
  emailFrom: s.emailFrom || 'CVCraft <asadokz18@gmail.com>',
  smtpPassSet: Boolean(s.smtpPass),
  smtpPass: '',
});

// GET /api/admin/settings
export const getAdminSettings = asyncHandler(async (req, res) => {
  await Settings.getSingleton();
  const s = await Settings.findOne({ key: 'global' }).select('+smtpPass').lean();
  sendSuccess(res, { settings: formatAdminSettings(s, req.user.email) });
});

// PUT /api/admin/settings
export const updateSettings = asyncHandler(async (req, res) => {
  if (typeof req.body.adminEmail === 'string') {
    const nextEmail = req.body.adminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nextEmail)) throw new ApiError(400, 'Please enter a valid admin email address.');
    if (nextEmail !== req.user.email) {
      if (await User.exists({ email: nextEmail, _id: { $ne: req.user._id } })) throw new ApiError(409, 'Another account is already using that email address.');
      req.user.email = nextEmail;
      await req.user.save({ validateBeforeSave: false });
    }
  }
  const updates = pick(req.body, [
    'siteName', 'tagline', 'supportEmail', 'emailFrom', 'smtpHost', 'smtpPort', 'smtpUser',
    'announcement', 'monetizationEnabled', 'allowGuestBuilder', 'allowRegistration', 'aiSuggestionsEnabled',
  ]);
  if (updates.smtpPort !== undefined) {
    const port = Number(updates.smtpPort);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new ApiError(400, 'SMTP port must be between 1 and 65535.');
    updates.smtpPort = port;
  }
  if (typeof req.body.smtpPass === 'string' && req.body.smtpPass.trim() !== '') {
    updates.smtpPass = req.body.smtpPass.trim();
  } else if (req.body.clearSmtpPass === true) {
    updates.smtpPass = '';
  }
  await Settings.findOneAndUpdate({ key: 'global' }, { $set: updates }, { new: true, upsert: true, runValidators: true });
  const fresh = await Settings.findOne({ key: 'global' }).select('+smtpPass').lean();
  sendSuccess(res, { settings: formatAdminSettings(fresh, req.user.email) }, 200, 'Settings saved.');
});

// POST /api/admin/settings/test-email
export const testAdminEmail = asyncHandler(async (req, res) => {
  const to = (req.body.to || req.user.email || '').trim();
  if (!to) throw new ApiError(400, 'Recipient email is required.');
  const result = await sendTestEmail(to);
  if (!result.delivered) throw new ApiError(400, 'SMTP is not fully configured yet. Enter SMTP Host, Port, User and Password, save settings, and try again.');
  sendSuccess(res, { to }, 200, `Test email sent to ${to}.`);
});
