import { Router } from 'express';
import * as c from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authLimiter, emailLimiter } from '../middleware/rateLimiter.js';
import { forgotRules, loginRules, registerRules, resetRules, verifyRules } from '../middleware/validators.js';

const router = Router();
router.post('/register', authLimiter, validate(registerRules), c.register);
router.post('/login', authLimiter, validate(loginRules), c.login);
router.post('/logout', protect, c.logout);
router.get('/me', protect, c.me);
router.post('/forgot-password', emailLimiter, validate(forgotRules), c.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetRules), c.resetPassword);
router.post('/verify-email', authLimiter, validate(verifyRules), c.verifyEmail);
router.post('/resend-verification', emailLimiter, protect, c.resendVerification);
export default router;
