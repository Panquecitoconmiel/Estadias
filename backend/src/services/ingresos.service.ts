import { consultar } from '../config/database';
import { serieMensual, ultimosDoceMeses } from '../utils/periodo';
import type { PuntoGrafica } from './flotilla.service';

/** Ingreso acumulado de los últimos doce meses. */
export async function resumen() {
  const { desde, actual } = await ultimosDoceMeses();
  const [fila] = await consultar<{ total: number | null; este_mes: number | null; unidades: number }>(`
    SELECT SUM(ri.importe) AS total,
           SUM(CASE WHEN SUBSTR(ri.fecha, 1, 7) = :actual THEN ri.importe ELSE 0 END) AS este_mes,
           COUNT(DISTINCT fv.id_economico) AS unidades
    FROM rep_ingresos ri
    INNER JOIN fleet_viajes fv ON fv.id_viaje = ri.id_viaje
    WHERE ri.fecha >= :desde AND ri.fecha <= CURDATE() AND fv.usuario_borra IS NULL`, { desde, actual });
  const total = fila?.total ?? 0;
  return { total, este_mes: fila?.este_mes ?? 0, promedio_unidad: fila?.unidades ? total / fila.unidades : 0 };
}

export async function detalle() {
  const { meses, desde } = await ultimosDoceMeses();
  const base = `
    FROM rep_ingresos ri
    INNER JOIN fleet_viajes fv ON fv.id_viaje = ri.id_viaje
    INNER JOIN fleet_economicos fe ON fe.id_economico = fv.id_economico
    WHERE ri.fecha >= :desde AND ri.fecha <= CURDATE() AND fv.usuario_borra IS NULL`;
  const porMes = await consultar<{ mes: string; valor: number }>(
    `SELECT SUBSTR(ri.fecha, 1, 7) AS mes, SUM(ri.importe) AS valor ${base} GROUP BY SUBSTR(ri.fecha, 1, 7)`, { desde });
  const porServicio = await consultar<PuntoGrafica>(
    `SELECT fv.tipo_servicio AS nombre, SUM(ri.importe) AS valor ${base} GROUP BY fv.tipo_servicio ORDER BY valor DESC`, { desde });
  const porUnidad = await consultar<PuntoGrafica>(
    `SELECT fe.no_economico AS nombre, SUM(ri.importe) AS valor ${base} GROUP BY fe.no_economico ORDER BY valor DESC LIMIT 5`, { desde });
  return { ...(await resumen()), por_mes: serieMensual(meses, porMes), por_servicio: porServicio, por_unidad: porUnidad };
}
