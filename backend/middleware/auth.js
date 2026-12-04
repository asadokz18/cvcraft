import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/helper.js';

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

const resolveUser = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  // tokenVersion lets logout / password change invalidate all previously issued tokens
  if (!user || !user.isActive || (user.tokenVersion || 0) !== decoded.v) return null;
  return user;
};

/** Requires a valid JWT. */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, 'Not authenticated. Please log in.');
  let user;
  try {
    user = await resolveUser(token);
  } catch {
    throw new ApiError(401, 'Session expired or invalid. Please log in again.');
  }
  if (!user) throw new ApiError(401, 'Session expired or account unavailable. Please log in again.');
  req.user = user;
  next();
});

/** Attaches req.user when a valid token is present, but never blocks the request. */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = (await resolveUser(token)) || undefined;
    } catch {
      req.user = undefined;
    }
  }
  next();
});

/** Role-based authorisation. Use after `protect`. */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new ApiError(403, 'You do not have permission to perform this action.'));
  next();
};
