import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validar } from '../middlewares/validate.middleware';
import { loginSchema } from '../schemas/auth.schema';

const router = Router();
router.post('/login', validar(loginSchema), authController.login);
router.get('/me', authMiddleware, authController.me);
export default router;
