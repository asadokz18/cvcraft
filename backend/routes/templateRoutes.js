import { Router } from 'express';
import * as c from '../controllers/templateController.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { templateRules } from '../middleware/validators.js';

const router = Router();
router.get('/', optionalAuth, c.getTemplates);
router.get('/:id', optionalAuth, c.getTemplate);
router.post('/', protect, authorize('admin'), validate(templateRules(false)), c.createTemplate);
router.put('/:id', protect, authorize('admin'), validate(templateRules(true)), c.updateTemplate);
router.delete('/:id', protect, authorize('admin'), c.deleteTemplate);
export default router;
