import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import authRoutes from './auth.routes';
import dashboardRoutes from './dashboard.routes';
import flotillaRoutes from './flotilla.routes';
import indicadoresRoutes from './indicadores.routes';

const router = Router();
router.use('/auth', authRoutes);
// Todo lo que sigue exige un JWT válido (RF-003).
router.use(authMiddleware);
router.use('/flotilla', flotillaRoutes);
router.use('/dashboard', dashboardRoutes);
router.use(indicadoresRoutes);
export default router;
