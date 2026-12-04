import { Router } from 'express';
import { getPublicSettings, getPublicStats, trackGuestDownload } from '../controllers/settingsController.js';
import { uploadImage } from '../controllers/uploadController.js';
import { suggestSummary } from '../controllers/aiController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { imageUpload, verifyImageSignature } from '../middleware/upload.js';
import { aiLimiter, emailLimiter, uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.get('/settings', getPublicSettings);
router.get('/stats/public', getPublicStats);
router.post('/stats/download', emailLimiter, trackGuestDownload);
router.post('/upload/image', protect, uploadLimiter, imageUpload.single('image'), verifyImageSignature, uploadImage);
router.post('/ai/summary', aiLimiter, optionalAuth, suggestSummary);
export default router;
