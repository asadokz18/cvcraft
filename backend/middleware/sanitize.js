import { sanitizeInput } from '../utils/helper.js';

/** Strips NoSQL operators and HTML tags from body, query and params. */
export const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') req.body = sanitizeInput(req.body);
  if (req.params) req.params = sanitizeInput(req.params);
  if (req.query) {
    const clean = sanitizeInput(req.query);
    for (const key of Object.keys(req.query)) delete req.query[key];
    Object.assign(req.query, clean);
  }
  next();
};
