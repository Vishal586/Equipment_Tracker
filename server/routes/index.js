import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import * as equipment from '../controllers/equipmentController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { error: 'Too many attempts, try later' } });

router.post('/auth/register', limiter, auth.register);
router.post('/auth/login', limiter, auth.login);
router.route('/equipment').all(requireAuth).get(equipment.list).post(equipment.create);
router.route('/equipment/:id').all(requireAuth).put(equipment.update).delete(equipment.remove);
router.use((req, res) => res.status(404).json({ error: 'Route not found' }));

export default router;
