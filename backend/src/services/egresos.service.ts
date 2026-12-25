import { consultar } from '../config/database';
import { serieMensual, ultimosDoceMeses } from '../utils/periodo';
import { listarUnidades, type PuntoGrafica } from './flotilla.service';

/** Egreso acumulado de los últimos doce meses. */
export async function resumen() {
  const { desde, actual } = await ultimosDoceMeses();
  const [fila] = await consultar<{ total: number | null; este_mes: number | null; unidades: number }>(`
    SELECT SUM(importe) AS total,
           SUM(CASE WHEN SUBSTR(fecha, 1, 7) = :actual THEN importe ELSE 0 END) AS este_mes,
           COUNT(DISTINCT id_economico) AS unidades
    FROM rep_egresos
    WHERE fecha >= :desde AND fecha <= CURDATE()`, { desde, actual });
  const total = fila?.total ?? 0;
  return { total, este_mes: fila?.este_mes ?? 0, promedio_unidad: fila?.unidades ? total / fila.unidades : 0 };
}

export async function detalle() {
  const { meses, desde } = await ultimosDoceMeses();
  const donde = 'WHERE fecha >= :desde AND fecha <= CURDATE()';
  const porMes = await consultar<{ mes: string; valor: number }>(
    `SELECT SUBSTR(fecha, 1, 7) AS mes, SUM(importe) AS valor FROM rep_egresos ${donde} GROUP BY SUBSTR(fecha, 1, 7)`, { desde });
  const porCategoria = await consultar<PuntoGrafica>(
    `SELECT categoria AS nombre, SUM(importe) AS valor FROM rep_egresos ${donde} GROUP BY categoria ORDER BY valor DESC`, { desde });
  const mayores = await consultar<{ id_economico: number; gasto: number }>(
    `SELECT id_economico, SUM(importe) AS gasto FROM rep_egresos ${donde} GROUP BY id_economico ORDER BY gasto DESC LIMIT 10`, { desde });
  const unidades = new Map((await listarUnidades()).map((u) => [u.id_economico, u]));
  return {
    ...(await resumen()),
    por_mes: serieMensual(meses, porMes),
    por_categoria: porCategoria,
    mayor_gasto: mayores.flatMap((m) => {
      const unidad = unidades.get(m.id_economico);
      return unidad ? [{ ...unidad, gasto: m.gasto }] : [];
    }),
  };
}
