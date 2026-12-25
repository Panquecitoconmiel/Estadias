import { consultar } from '../config/database';
import { agrupar, listarUnidades, type PuntoGrafica } from './flotilla.service';

const ABIERTA = "o.activo = 1 AND o.estatus <> 'Cerrada' AND fe.activo = 1 AND fe.usuario_borra IS NULL";

export async function resumen() {
  const filas = await consultar<{ clasificacion: string; total: number }>(`
    SELECT fe.clasificacion, COUNT(DISTINCT o.id_unidad) AS total
    FROM mtto_ordenes_servicio o
    INNER JOIN fleet_economicos fe ON fe.id_economico = o.id_unidad
    WHERE ${ABIERTA}
    GROUP BY fe.clasificacion`);
  const de = (clasificacion: string) => filas.find((f) => f.clasificacion === clasificacion)?.total ?? 0;
  return {
    total: filas.reduce((s, f) => s + f.total, 0),
    camiones: de('Tractocamion'),
    remolques: de('Caja seca'),
    dollys: de('Dolly'),
  };
}

export async function detalle() {
  const tipos = await consultar<PuntoGrafica>(`
    SELECT r.razon AS nombre, COUNT(*) AS valor
    FROM mtto_ordenes_servicio o
    INNER JOIN mtto_razon_reparacion r ON r.id = o.id_razon_reparacion
    INNER JOIN fleet_economicos fe ON fe.id_economico = o.id_unidad
    WHERE ${ABIERTA}
    GROUP BY r.razon
    ORDER BY valor DESC`);
  const dias = await consultar<{ dias: number }>(`
    SELECT (UNIX_TIMESTAMP(o.fecha_estimada_entrega) - UNIX_TIMESTAMP(o.fecha_ingreso)) / 86400 AS dias
    FROM mtto_ordenes_servicio o
    INNER JOIN fleet_economicos fe ON fe.id_economico = o.id_unidad
    WHERE ${ABIERTA}`);
  const enTaller = (await listarUnidades()).filter((u) => u.estado === 'En taller');
  return {
    ...(await resumen()),
    unidades: enTaller,
    tipos_reparacion: tipos,
    tiempo_estimado: agrupar(dias.map((d) => d.dias), [['1-2 días', 2.5], ['3-5 días', 5.5], ['1-2 semanas', 14.5], ['2+ semanas', Infinity]]),
  };
}
