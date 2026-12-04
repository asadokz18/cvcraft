import User from '../models/User.js';
import CV from '../models/CV.js';
import Template from '../models/Template.js';
import { ApiError, asyncHandler, isObjectId, pick, sendSuccess, signToken } from '../utils/helper.js';
import { deleteImage, uploadBuffer } from '../library/cloudinary.js';
import { sendPasswordChangedEmail } from '../library/mailer.js';

// GET /api/users/profile
export const getProfile = asyncHandler(async (req, res) => {
  const [user, cvCount, downloads] = await Promise.all([
    User.findById(req.user._id).populate('savedTemplates', 'name slug layout style isPremium defaults columns description'),
    CV.countDocuments({ user: req.user._id }),
    CV.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: null, total: { $sum: '$downloads' } } }]),
  ]);
  sendSuccess(res, { user, stats: { cvCount, downloads: downloads[0]?.total || 0 } });
});

// PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const updates = pick(req.body, ['name', 'headline']);
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  sendSuccess(res, { user }, 200, 'Profile updated.');
});

// PUT /api/users/password
export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect.');
  user.password = req.body.newPassword;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  sendPasswordChangedEmail(user).catch(() => { });
  sendSuccess(res, { token: signToken(user), user }, 200, 'Password changed.');
});

// POST /api/users/avatar (multipart "image")
export const uploadAvatar = asyncHandler(async (req, res) => {
  const uploaded = await uploadBuffer(req.file.buffer, { folder: 'avatars', publicId: `user_${req.user._id}`, mimeType: req.file.mimetype });
  const user = await User.findByIdAndUpdate(req.user._id, { avatar: uploaded }, { new: true });
  sendSuccess(res, { user }, 200, 'Avatar updated.');
});

// DELETE /api/users/account
export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!req.body?.password || !(await user.comparePassword(req.body.password))) throw new ApiError(400, 'Please confirm with your correct password.');
  if (user.role === 'admin' && (await User.countDocuments({ role: 'admin' })) <= 1) throw new ApiError(400, 'The last admin account cannot be deleted.');
  await deleteImage(user.avatar?.publicId);
  await CV.deleteMany({ user: user._id });
  await user.deleteOne();
  sendSuccess(res, {}, 200, 'Your account and all CVs have been deleted.');
});

// GET /api/users/saved-templates
export const getSavedTemplates = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({ path: 'savedTemplates', match: { isActive: true } });
  sendSuccess(res, { templates: user.savedTemplates });
});

// POST /api/users/saved-templates/:templateId – toggles a favourite template
export const toggleSavedTemplate = asyncHandler(async (req, res) => {
  const { templateId } = req.params;
  if (!isObjectId(templateId)) throw new ApiError(400, 'Invalid template id');
  if (!(await Template.exists({ _id: templateId }))) throw new ApiError(404, 'Template not found');
  const user = await User.findById(req.user._id);
  const idx = user.savedTemplates.findIndex((id) => id.toString() === templateId);
  const saved = idx === -1;
  if (saved) user.savedTemplates.push(templateId);
  else user.savedTemplates.splice(idx, 1);
  await user.save({ validateBeforeSave: false });
  sendSuccess(res, { saved, savedTemplates: user.savedTemplates }, 200, saved ? 'Template saved.' : 'Template removed from saved.');
});
