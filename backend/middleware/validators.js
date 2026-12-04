import { body, param } from 'express-validator';

const password = (field = 'password') =>
  body(field)
    .isString().withMessage('Password is required')
    .isLength({ min: 8, max: 128 }).withMessage('Password must be 8–128 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number');

const email = body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail({ gmail_remove_dots: false });

export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  email,
  password(),
];
export const loginRules = [email, body('password').isString().notEmpty().withMessage('Password is required')];
export const forgotRules = [email];
export const resetRules = [body('token').isString().isLength({ min: 20 }).withMessage('Invalid reset token'), password()];
export const verifyRules = [body('token').isString().isLength({ min: 20 }).withMessage('Invalid verification token')];
export const changePasswordRules = [body('currentPassword').isString().notEmpty().withMessage('Current password is required'), password('newPassword')];
export const profileRules = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('headline').optional().trim().isLength({ max: 120 }).withMessage('Headline is too long'),
];
export const idParam = [param('id').isMongoId().withMessage('Invalid id')];

const objectOrUndefined = (f) => body(f).optional().isObject().withMessage(`${f} must be an object`);
const arrayOrUndefined = (f) => body(f).optional().isArray({ max: 50 }).withMessage(`${f} must be a list (max 50 items)`);

export const cvRules = (isUpdate = false) => [
  (isUpdate ? body('category').optional() : body('category')).isString().trim().isLength({ min: 2, max: 60 }).withMessage('Category is required'),
  (isUpdate ? body('template').optional() : body('template')).isString().trim().isLength({ min: 2, max: 60 }).withMessage('Template is required'),
  body('title').optional().isString().trim().isLength({ max: 100 }).withMessage('Title is too long'),
  objectOrUndefined('personal'), objectOrUndefined('summary'), objectOrUndefined('skills'),
  objectOrUndefined('additional'), objectOrUndefined('customization'),
  arrayOrUndefined('experience'), arrayOrUndefined('education'), arrayOrUndefined('projects'),
  arrayOrUndefined('certifications'), arrayOrUndefined('languages'), arrayOrUndefined('enabledSections'),
];

export const templateRules = (isUpdate = false) => [
  (isUpdate ? body('name').optional() : body('name')).isString().trim().isLength({ min: 2, max: 60 }).withMessage('Template name is required (2–60 chars)'),
  (isUpdate ? body('layout').optional() : body('layout')).isString().withMessage('Layout is required'),
  body('description').optional().isString().isLength({ max: 300 }),
  body('style').optional().isString().isLength({ max: 40 }),
  body('isPremium').optional().isBoolean(), body('isActive').optional().isBoolean(),
  body('isAtsFriendly').optional().isBoolean(), body('isFeatured').optional().isBoolean(),
  body('columns').optional().isIn([1, 2]),
  body('categories').optional().isArray(), body('defaults').optional().isObject(),
];

export const categoryRules = (isUpdate = false) => [
  (isUpdate ? body('name').optional() : body('name')).isString().trim().isLength({ min: 2, max: 60 }).withMessage('Category name is required'),
  body('description').optional().isString().isLength({ max: 400 }),
  body('icon').optional().isString().isLength({ max: 40 }),
  body('color').optional().matches(/^#[0-9a-f]{6}$/i).withMessage('Color must be a hex value'),
  body('skills').optional().isObject(), body('summaries').optional().isArray(),
  body('isActive').optional().isBoolean(),
];
