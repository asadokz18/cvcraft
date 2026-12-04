import { Router } from 'express';
import * as c from '../controllers/categoryController.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categoryRules } from '../middleware/validators.js';

const router = Router();
router.get('/', optionalAuth, c.getCategories);
router.get('/:id', optionalAuth, c.getCategory);
router.post('/', protect, authorize('admin'), validate(categoryRules(false)), c.createCategory);
router.put('/:id', protect, authorize('admin'), validate(categoryRules(true)), c.updateCategory);
router.delete('/:id', protect, authorize('admin'), c.deleteCategory);
export default router;
