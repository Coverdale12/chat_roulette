import express from 'express';
import { UserController } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Открытые маршруты
router.get('/health', UserController.healthCheck);

// Защищенные маршруты
router.get('/api/me', authMiddleware, UserController.getMe);

export default router;