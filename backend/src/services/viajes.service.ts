import { consultar } from '../config/database';
import { serieMensual, ultimosDoceMeses } from '../utils/periodo';
import type { PuntoGrafica } from './flotilla.service';

const VIGENTES = "fv.usuario_borra IS NULL AND fv.estatus <> 'Programado' AND fv.fecha_salida >= :desde";

/** Viajes de los últimos doce meses. */
export async function resumen() {
  const { desde, actual } = await ultimosDoceMeses();
  const [fila] = await consultar<{ total: number; este_mes: number | null; unidades: number }>(`
    SELECT COUNT(*) AS total,
           SUM(CASE WHEN SUBSTR(fv.fecha_salida, 1, 7) = :actual THEN 1 ELSE 0 END) AS este_mes,
           COUNT(DISTINCT fv.id_economico) AS unidades
    FROM fleet_viajes fv WHERE ${VIGENTES}`, { desde, actual });
  const total = fila?.total ?? 0;
  return { total, este_mes: fila?.este_mes ?? 0, promedio_unidad: fila?.unidades ? Math.round(total / fila.unidades) : 0 };
}

/** Viajes completados contra programados de los últimos seis meses (gráfica del panel principal). */
export async function porMes() {
  const { meses, desde } = await ultimosDoceMeses();
  const completados = await consultar<{ mes: string; valor: number }>(`
    SELECT SUBSTR(fv.fecha_salida, 1, 7) AS mes, COUNT(*) AS valor
    FROM fleet_viajes fv WHERE ${VIGENTES} AND fv.estatus = 'Completado'
    GROUP BY SUBSTR(fv.fecha_salida, 1, 7)`, { desde });
  const programados = await consultar<{ mes: string; valor: number }>(
    'SELECT mes, programados AS valor FROM rep_viajes_programados WHERE mes >= :mes', { mes: desde.slice(0, 7) });
  const serieProgramados = serieMensual(meses, programados);
  return serieMensual(meses, completados)
    .map((m, i) => ({ nombre: m.nombre, completados: m.valor, programados: serieProgramados[i]?.valor ?? 0 }))
    .slice(-6);
}

export async function detalle() {
  const { meses, desde } = await ultimosDoceMeses();
  const porMesTotal = await consultar<{ mes: string; valor: number }>(`
    SELECT SUBSTR(fv.fecha_salida, 1, 7) AS mes, COUNT(*) AS valor
    FROM fleet_viajes fv WHERE ${VIGENTES} GROUP BY SUBSTR(fv.fecha_salida, 1, 7)`, { desde });
  const destinos = await consultar<PuntoGrafica>(`
    SELECT rd.ciudad AS nombre, COUNT(*) AS valor
    FROM fleet_viajes fv
    INNER JOIN tra_rutas tr ON tr.id = fv.id_ruta
    INNER JOIN rep_destinos rd ON rd.id = tr.id_destino
    WHERE ${VIGENTES}
    GROUP BY rd.ciudad ORDER BY valor DESC`, { desde });
  const otros = destinos.slice(5).reduce((s, d) => s + d.valor, 0);
  const ultimos = await consultar<{
    id_viaje: number; folio: string; estado: string; conductor: string | null; unidad: string;
    ruta: string; tipo_servicio: string; fecha_salida: string; fecha_llegada_estimada: string;
  }>(`
    SELECT fv.id_viaje, fv.folio, fv.estatus AS estado,
           CASE WHEN mp.id_personal IS NULL THEN NULL ELSE CONCAT_WS(' ', mp.nombre, mp.apaterno, mp.amaterno) END AS conductor,
           fe.no_economico AS unidad, tr.ruta, fv.tipo_servicio, fv.fecha_salida, fv.fecha_llegada_estimada
    FROM fleet_viajes fv
    INNER JOIN fleet_economicos fe ON fe.id_economico = fv.id_economico
    INNER JOIN tra_rutas tr ON tr.id = fv.id_ruta
    LEFT JOIN main_personal mp ON mp.id_personal = fv.id_operador
    WHERE fv.usuario_borra IS NULL
    ORDER BY fv.fecha_salida DESC, fv.id_viaje DESC LIMIT 100`);
  return {
    ...(await resumen()),
    por_mes: serieMensual(meses, porMesTotal),
    por_destino: otros ? [...destinos.slice(0, 5), { nombre: 'Otros', valor: otros }] : destinos,
    ultimos,
  };
}
