import crypto from 'crypto';
import jwt from 'jsonwebtoken';

/** Error with an HTTP status code, handled by the central error middleware. */
export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

/** Wraps async route handlers so rejected promises reach the error middleware. */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const sendSuccess = (res, data = {}, statusCode = 200, message) =>
  res.status(statusCode).json({ success: true, ...(message ? { message } : {}), ...data });

export const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role, v: user.tokenVersion || 0 }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

/** Returns a random raw token (sent to the user) and its sha256 hash (stored in DB). */
export const createRandomToken = () => {
  const raw = crypto.randomBytes(32).toString('hex');
  return { raw, hashed: hashToken(raw) };
};

export const escapeRegex = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const slugify = (s = '') =>
  String(s).toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const pick = (obj = {}, keys = []) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

export const isObjectId = (id) => /^[a-f0-9]{24}$/i.test(String(id));

/** Removes HTML tags / script blocks from a string without touching plain text like "C++ < Java". */
const stripTags = (value) =>
  value
    .replace(/<\s*(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/javascript\s*:/gi, '');

/**
 * Recursively sanitizes user input:
 *  - drops keys starting with "$" or containing "." (NoSQL operator injection)
 *  - strips HTML tags from strings (stored XSS)
 *  - leaves image data URLs intact (profile photos for guest-created CVs)
 */
export const sanitizeInput = (value, depth = 0) => {
  if (depth > 12) return undefined;
  if (typeof value === 'string') {
    if (/^data:image\/(png|jpe?g|webp);base64,[a-z0-9+/=]+$/i.test(value)) return value;
    return stripTags(value);
  }
  if (Array.isArray(value)) return value.map((v) => sanitizeInput(v, depth + 1));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeInput(v, depth + 1);
    }
    return out;
  }
  return value;
};

export const paginate = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

export const clientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');
