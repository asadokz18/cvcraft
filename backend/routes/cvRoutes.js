import { Router } from 'express';
import * as c from '../controllers/cvController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cvRules, idParam } from '../middleware/validators.js';

const router = Router();
router.use(protect);
router.route('/').post(validate(cvRules(false)), c.createCV).get(c.getMyCVs);
router.route('/:id')
  .get(validate(idParam), c.getCV)
  .put(validate([...idParam, ...cvRules(true)]), c.updateCV)
  .delete(validate(idParam), c.deleteCV);
router.post('/:id/duplicate', validate(idParam), c.duplicateCV);
router.post('/:id/download', validate(idParam), c.trackCVDownload);
export default router;
