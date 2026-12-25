import { Router } from 'express';
import { responder } from '../controllers/consulta.controller';
import * as dashboardController from '../controllers/dashboard.controller';
import { requiereRol } from '../middlewares/auth.middleware';
import { validar } from '../middlewares/validate.middleware';
import { vistaSchema } from '../schemas/dashboard.schema';
import { listarVistasPerfil } from '../services/dashboard.service';

const router = Router();
router.get('/me', dashboardController.obtener);
router.put('/me', validar(vistaSchema), dashboardController.guardar);
router.delete('/me', dashboardController.restablecer);
router.get('/perfiles', requiereRol('admin'), responder(listarVistasPerfil));
router.put('/perfiles/:id', requiereRol('admin'), validar(vistaSchema), dashboardController.guardarPerfil);
export default router;
