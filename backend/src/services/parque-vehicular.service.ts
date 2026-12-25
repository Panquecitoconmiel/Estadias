import { consultar } from '../config/database';
import { distribucionUnidades, type PuntoGrafica } from './flotilla.service';

const DIAS_AVISO = 30;
const POR_VENCER = `(UNIX_TIMESTAMP(rd.fecha_vencimiento) - UNIX_TIMESTAMP(CURDATE())) / 86400 <= ${DIAS_AVISO}`;
const BASE = `
  FROM rep_documentos rd
  INNER JOIN fleet_economicos fe ON fe.id_economico = rd.id_economico
  WHERE fe.activo = 1 AND fe.usuario_borra IS NULL`;

/** Unidades registradas y documentos vencidos o que vencen en los próximos 30 días. */
export async function resumen() {
  const [unidades] = await consultar<{ total: number }>('SELECT COUNT(*) AS total FROM fleet_economicos WHERE activo = 1 AND usuario_borra IS NULL');
  const [documentos] = await consultar<{ total: number; por_vencer: number | null }>(
    `SELECT COUNT(*) AS total, SUM(CASE WHEN ${POR_VENCER} THEN 1 ELSE 0 END) AS por_vencer ${BASE}`);
  const porVencer = documentos?.por_vencer ?? 0;
  return { unidades: unidades?.total ?? 0, por_vencer: porVencer, en_regla: (documentos?.total ?? 0) - porVencer };
}

export async function detalle() {
  const porVencer = await consultar<{ id: number; id_economico: number; no_economico: string; documento: string; fecha_vencimiento: string }>(
    `SELECT rd.id, fe.id_economico, fe.no_economico, rd.documento, rd.fecha_vencimiento ${BASE} AND ${POR_VENCER} ORDER BY rd.fecha_vencimiento`);
  const antiguedad = await consultar<PuntoGrafica>(`
    SELECT CASE WHEN modelo < '2012' THEN '2008-2011' WHEN modelo < '2016' THEN '2012-2015'
                WHEN modelo < '2020' THEN '2016-2019' ELSE '2020 o más' END AS nombre, COUNT(*) AS valor
    FROM fleet_economicos WHERE activo = 1 AND usuario_borra IS NULL
    GROUP BY nombre ORDER BY nombre`);
  return { ...(await resumen()), por_tipo: await distribucionUnidades(), por_modelo: antiguedad, documentos_por_vencer: porVencer };
}
