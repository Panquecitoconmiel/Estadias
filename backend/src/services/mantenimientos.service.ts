import { consultar } from '../config/database';
import { agrupar, type PuntoGrafica } from './flotilla.service';

const PENDIENTE = "rm.estatus = 'Programado' AND rm.fecha_programada >= CURDATE()";

export async function resumen() {
  const [fila] = await consultar<{ total: number }>(`SELECT COUNT(*) AS total FROM rep_mantenimientos rm WHERE ${PENDIENTE}`);
  return { total: fila?.total ?? 0 };
}

export async function detalle() {
  const porTipo = await consultar<PuntoGrafica>(
    `SELECT rm.tipo AS nombre, COUNT(*) AS valor FROM rep_mantenimientos rm WHERE ${PENDIENTE} GROUP BY rm.tipo ORDER BY valor DESC`);
  const listado = await consultar<{ id: number; id_economico: number; no_economico: string; tipo: string; fecha_programada: string; dias: number }>(`
    SELECT rm.id, fe.id_economico, fe.no_economico, rm.tipo, rm.fecha_programada,
           (UNIX_TIMESTAMP(rm.fecha_programada) - UNIX_TIMESTAMP(CURDATE())) / 86400 AS dias
    FROM rep_mantenimientos rm
    INNER JOIN fleet_economicos fe ON fe.id_economico = rm.id_economico
    WHERE ${PENDIENTE}
    ORDER BY rm.fecha_programada, fe.no_economico`);
  return {
    ...(await resumen()),
    por_tipo: porTipo,
    por_semana: agrupar(listado.map((m) => m.dias), [['Próx. 7 días', 7.5], ['8-14 días', 14.5], ['15-21 días', 21.5], ['22+ días', Infinity]]),
    listado,
  };
}
