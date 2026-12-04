import { Router } from 'express';
import * as c from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { changePasswordRules, profileRules } from '../middleware/validators.js';
import { imageUpload, verifyImageSignature } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.use(protect);
router.get('/profile', c.getProfile);
router.put('/profile', validate(profileRules), c.updateProfile);
router.put('/password', validate(changePasswordRules), c.changePassword);
router.post('/avatar', uploadLimiter, imageUpload.single('image'), verifyImageSignature, c.uploadAvatar);
router.delete('/account', c.deleteAccount);
router.get('/saved-templates', c.getSavedTemplates);
router.post('/saved-templates/:templateId', c.toggleSavedTemplate);
export default router;
