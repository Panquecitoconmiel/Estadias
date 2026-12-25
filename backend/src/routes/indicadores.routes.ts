import { Router } from 'express';
import { responder } from '../controllers/consulta.controller';
import * as egresos from '../services/egresos.service';
import * as ingresos from '../services/ingresos.service';
import * as mantenimientos from '../services/mantenimientos.service';
import * as parqueVehicular from '../services/parque-vehicular.service';
import * as taller from '../services/taller.service';
import * as viajes from '../services/viajes.service';

/** Los seis indicadores con datos de ejemplo. Cada uno tiene su resumen (tarjeta) y su detalle (vista). */
const router = Router();
router.get('/taller', responder(taller.resumen));
router.get('/taller/detalle', responder(taller.detalle));
router.get('/ingresos', responder(ingresos.resumen));
router.get('/ingresos/detalle', responder(ingresos.detalle));
router.get('/egresos', responder(egresos.resumen));
router.get('/egresos/detalle', responder(egresos.detalle));
router.get('/viajes', responder(viajes.resumen));
router.get('/viajes/detalle', responder(viajes.detalle));
router.get('/viajes/por-mes', responder(viajes.porMes));
router.get('/mantenimientos', responder(mantenimientos.resumen));
router.get('/mantenimientos/detalle', responder(mantenimientos.detalle));
router.get('/parque-vehicular', responder(parqueVehicular.resumen));
router.get('/parque-vehicular/detalle', responder(parqueVehicular.detalle));
export default router;
