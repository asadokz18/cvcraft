import { Router } from 'express';
import * as c from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../middleware/validators.js';

const router = Router();
router.use(protect, authorize('admin'));
router.get('/dashboard', c.getDashboard);
router.get('/users', c.getUsers);
router.put('/users/:id', validate(idParam), c.updateUser);
router.delete('/users/:id', validate(idParam), c.deleteUser);
router.get('/cvs', c.getAllCVs);
router.delete('/cvs/:id', validate(idParam), c.deleteAnyCV);
router.get('/templates', c.getAllTemplates);
router.get('/settings', c.getAdminSettings);
router.put('/settings', c.updateSettings);
router.post('/settings/test-email', c.testAdminEmail);
export default router;
