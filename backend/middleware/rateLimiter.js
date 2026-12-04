import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({ windowMs, limit, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, message } });

export const apiLimiter = make(15 * 60 * 1000, 600, 'Too many requests, please try again later.');
export const authLimiter = make(15 * 60 * 1000, 25, 'Too many authentication attempts. Please wait 15 minutes.');
export const emailLimiter = make(60 * 60 * 1000, 8, 'Too many email requests. Please try again in an hour.');
export const aiLimiter = make(60 * 60 * 1000, 30, 'AI suggestion limit reached. Please try again later.');
export const uploadLimiter = make(60 * 60 * 1000, 40, 'Upload limit reached. Please try again later.');
