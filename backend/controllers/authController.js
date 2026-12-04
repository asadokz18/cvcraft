import User from '../models/User.js';
import Settings from '../models/Settings.js';
import { ApiError, asyncHandler, createRandomToken, hashToken, sendSuccess, signToken } from '../utils/helper.js';
import { sendPasswordChangedEmail, sendPasswordResetEmail, sendVerificationEmail } from '../library/mailer.js';

const authResponse = (res, user, status = 200, message) => sendSuccess(res, { token: signToken(user), user }, status, message);

const issueVerification = async (user) => {
  const { raw, hashed } = createRandomToken();
  user.verificationToken = hashed;
  user.verificationExpires = Date.now() + 24 * 60 * 60 * 1000;
  await user.save({ validateBeforeSave: false });
  await sendVerificationEmail(user, raw).catch((e) => console.error('Verification email failed:', e.message));
};

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  if (!settings.allowRegistration) throw new ApiError(403, 'New registrations are currently disabled.');
  const { name, email, password } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists.');
  const user = await User.create({ name, email, password });
  await issueVerification(user);
  authResponse(res, user, 201, 'Account created. Please check your email to verify your account.');
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password.');
  if (!user.isActive) throw new ApiError(403, 'This account has been suspended. Please contact support.');
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  authResponse(res, user, 200, 'Logged in successfully.');
});

// POST /api/auth/logout – invalidates every token issued to this user
export const logout = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  sendSuccess(res, {}, 200, 'Logged out successfully.');
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedTemplates', 'name slug layout style isPremium defaults columns');
  sendSuccess(res, { user });
});

// POST /api/auth/forgot-password – always responds the same to prevent email enumeration
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user && user.isActive) {
    const { raw, hashed } = createRandomToken();
    user.resetPasswordToken = hashed;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    await sendPasswordResetEmail(user, raw).catch((e) => console.error('Reset email failed:', e.message));
  }
  sendSuccess(res, {}, 200, 'If an account exists for that email, a password reset link has been sent.');
});

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.body.token),
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired.');
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.tokenVersion = (user.tokenVersion || 0) + 1; // sign out other sessions
  user.isVerified = true; // proving access to the inbox also verifies it
  await user.save();
  sendPasswordChangedEmail(user).catch(() => {});
  authResponse(res, user, 200, 'Password reset successfully.');
});

// POST /api/auth/verify-email
export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    verificationToken: hashToken(req.body.token),
    verificationExpires: { $gt: Date.now() },
  }).select('+verificationToken +verificationExpires');
  if (!user) throw new ApiError(400, 'This verification link is invalid or has expired.');
  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationExpires = undefined;
  await user.save({ validateBeforeSave: false });
  sendSuccess(res, { user }, 200, 'Email verified successfully.');
});

// POST /api/auth/resend-verification
export const resendVerification = asyncHandler(async (req, res) => {
  if (req.user.isVerified) return sendSuccess(res, {}, 200, 'Your email is already verified.');
  await issueVerification(req.user);
  sendSuccess(res, {}, 200, 'Verification email sent.');
});
