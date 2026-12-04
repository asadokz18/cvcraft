import { validationResult } from 'express-validator';
import { ApiError } from '../utils/helper.js';

/** Runs an array of express-validator chains and throws a 400 with field details on failure. */
export const validate = (chains) => async (req, _res, next) => {
  for (const chain of chains) await chain.run(req);
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
  next(new ApiError(400, details[0].message, details));
};
