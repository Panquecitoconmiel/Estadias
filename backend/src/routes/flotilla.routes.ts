import { Router } from 'express';
import { responder } from '../controllers/consulta.controller';
import { obtenerUnidad } from '../controllers/flotilla.controller';
import * as flotilla from '../services/flotilla.service';

const router = Router();
router.get('/camiones-viajando', responder(flotilla.contarCamionesViajando));
router.get('/camiones-viajando/detalle', responder(flotilla.detalleCamionesViajando));
router.get('/camiones-viajando/graficas', responder(flotilla.graficasCamionesViajando));
router.get('/camiones-detenidos', responder(flotilla.contarCamionesDetenidos));
router.get('/camiones-detenidos/detalle', responder(flotilla.detalleCamionesDetenidos));
router.get('/camiones-detenidos/graficas', responder(flotilla.graficasCamionesDetenidos));
router.get('/unidades', responder(flotilla.listarUnidades));
router.get('/unidades/:id', obtenerUnidad);
router.get('/distribucion', responder(flotilla.distribucionUnidades));
router.get('/ubicaciones', responder(flotilla.ubicaciones));
export default router;
