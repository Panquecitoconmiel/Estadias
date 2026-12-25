import { consultar } from '../config/database';
import { ErrorHttp } from '../utils/errores';

export interface PuntoGrafica { nombre: string; valor: number }

export interface Unidad {
  id_economico: number;
  no_economico: string;
  tipo: string;
  estado: string;
  conductor: string | null;
}

/**
 * Una sola asignación por unidad para el día actual. fleet_viaje_config puede tener varios registros
 * de la misma unidad en un día; se toma el más reciente para que el detalle coincida con el conteo.
 */
const VIAJE_HOY = `
  SELECT fvc.id_economico, MAX(fvc.id_viaje_config) AS id_viaje_config
  FROM fleet_viaje_config fvc
  INNER JOIN fleet_economicos fe ON fe.id_economico = fvc.id_economico
  WHERE fvc.fecha_viaje = CURDATE()
    AND fvc.usuario_borra IS NULL
    AND fe.activo = 1
    AND fe.usuario_borra IS NULL
  GROUP BY fvc.id_economico`;

const EN_TALLER = `
  SELECT id_unidad, MAX(id) AS id_orden
  FROM mtto_ordenes_servicio
  WHERE activo = 1 AND estatus <> 'Cerrada'
  GROUP BY id_unidad`;

/** Último operador asignado a cada unidad. */
const ULTIMA_ASIGNACION = `
  SELECT id_economico, MAX(id_viaje_config) AS id_viaje_config
  FROM fleet_viaje_config
  WHERE usuario_borra IS NULL AND fecha_viaje <= CURDATE()
  GROUP BY id_economico`;

const NOMBRE_OPERADOR = "CONCAT_WS(' ', mp.nombre, mp.apaterno, mp.amaterno)";
const TIPO = `CASE fe.clasificacion WHEN 'Tractocamion' THEN 'TractoCamión' WHEN 'Caja seca' THEN 'Remolque' ELSE fe.clasificacion END`;
const ESTADO = `CASE WHEN hoy.id_economico IS NOT NULL THEN 'En viaje' WHEN taller.id_unidad IS NOT NULL THEN 'En taller' ELSE 'Detenido' END`;

const ORDEN_TIPO = "CASE fe.clasificacion WHEN 'Tractocamion' THEN 1 WHEN 'Caja seca' THEN 2 ELSE 3 END";

const SELECT_UNIDADES = `
  SELECT fe.id_economico, fe.no_economico, ${TIPO} AS tipo, ${ESTADO} AS estado,
         CASE WHEN mp.id_personal IS NULL THEN NULL ELSE ${NOMBRE_OPERADOR} END AS conductor,
         fe.modelo, fe.placas
  FROM fleet_economicos fe
  LEFT JOIN (${VIAJE_HOY}) hoy ON hoy.id_economico = fe.id_economico
  LEFT JOIN (${EN_TALLER}) taller ON taller.id_unidad = fe.id_economico
  LEFT JOIN (${ULTIMA_ASIGNACION}) ultima ON ultima.id_economico = fe.id_economico
  LEFT JOIN fleet_viaje_config fvc ON fvc.id_viaje_config = ultima.id_viaje_config
  LEFT JOIN main_personal mp ON mp.id_personal = fvc.id_operador
  WHERE fe.activo = 1 AND fe.usuario_borra IS NULL`;

export async function contarCamionesViajando() {
  const [fila] = await consultar<{ camiones_viajando: number }>(`SELECT COUNT(*) AS camiones_viajando FROM (${VIAJE_HOY}) subquery`);
  return { camiones_viajando: fila?.camiones_viajando ?? 0 };
}

/** Unidades activas menos las que tienen viaje hoy, con su desglose por clasificación. */
export async function contarCamionesDetenidos() {
  const filas = await consultar<{ clasificacion: string; total: number }>(`
    SELECT fe.clasificacion, COUNT(*) AS total
    FROM fleet_economicos fe
    LEFT JOIN (${VIAJE_HOY}) hoy ON hoy.id_economico = fe.id_economico
    WHERE fe.activo = 1 AND fe.usuario_borra IS NULL AND hoy.id_economico IS NULL
    GROUP BY fe.clasificacion`);
  const de = (clasificacion: string) => filas.find((f) => f.clasificacion === clasificacion)?.total ?? 0;
  return {
    camiones_detenidos: filas.reduce((suma, f) => suma + f.total, 0),
    tractocamiones: de('Tractocamion'),
    remolques: de('Caja seca'),
    dollys: de('Dolly'),
  };
}

export async function detalleCamionesViajando() {
  return consultar<{
    id_economico: number; no_economico: string; clasificacion: string; modelo: string; placas: string | null;
    operador: string; origen: string; destino: string; fecha_llegada_estimada: string; estatus: string;
  }>(`
    SELECT fe.id_economico, fe.no_economico, fe.clasificacion, fe.modelo, fe.placas,
           ${NOMBRE_OPERADOR} AS operador, fvc.origen1 AS origen, fvc.destino1 AS destino,
           fv.fecha_llegada_estimada, 'En viaje' AS estatus
    FROM (${VIAJE_HOY}) hoy
    INNER JOIN fleet_viaje_config fvc ON fvc.id_viaje_config = hoy.id_viaje_config
    INNER JOIN fleet_economicos fe ON fe.id_economico = fvc.id_economico
    LEFT JOIN main_personal mp ON mp.id_personal = fvc.id_operador
    LEFT JOIN fleet_viajes fv ON fv.id_viaje = fvc.id_viaje
    ORDER BY fe.no_economico`);
}

export async function detalleCamionesDetenidos() {
  return consultar<{
    id_economico: number; no_economico: string; clasificacion: string; modelo: string;
    placas: string | null; operador: string | null; estatus: string;
  }>(`
    SELECT fe.id_economico, fe.no_economico, fe.clasificacion, fe.modelo, fe.placas,
           CASE WHEN mp.id_personal IS NULL THEN NULL ELSE ${NOMBRE_OPERADOR} END AS operador,
           ${ESTADO} AS estatus
    FROM fleet_economicos fe
    LEFT JOIN (${VIAJE_HOY}) hoy ON hoy.id_economico = fe.id_economico
    LEFT JOIN (${EN_TALLER}) taller ON taller.id_unidad = fe.id_economico
    LEFT JOIN (${ULTIMA_ASIGNACION}) ultima ON ultima.id_economico = fe.id_economico
    LEFT JOIN fleet_viaje_config fvc ON fvc.id_viaje_config = ultima.id_viaje_config
    LEFT JOIN main_personal mp ON mp.id_personal = fvc.id_operador
    WHERE fe.activo = 1 AND fe.usuario_borra IS NULL AND hoy.id_economico IS NULL
    ORDER BY ${ORDEN_TIPO}, fe.no_economico`);
}

export async function graficasCamionesViajando() {
  const porRuta = await consultar<PuntoGrafica>(`
    SELECT rd.region AS nombre, COUNT(*) AS valor
    FROM (${VIAJE_HOY}) hoy
    INNER JOIN fleet_viaje_config fvc ON fvc.id_viaje_config = hoy.id_viaje_config
    INNER JOIN fleet_viajes fv ON fv.id_viaje = fvc.id_viaje
    INNER JOIN tra_rutas tr ON tr.id = fv.id_ruta
    INNER JOIN rep_destinos rd ON rd.id = tr.id_destino
    GROUP BY rd.region
    ORDER BY valor DESC`);
  const horas = await consultar<{ horas: number }>(`
    SELECT (UNIX_TIMESTAMP(fv.fecha_llegada_estimada) - UNIX_TIMESTAMP(NOW())) / 3600 AS horas
    FROM (${VIAJE_HOY}) hoy
    INNER JOIN fleet_viaje_config fvc ON fvc.id_viaje_config = hoy.id_viaje_config
    INNER JOIN fleet_viajes fv ON fv.id_viaje = fvc.id_viaje`);
  return { por_ruta: porRuta, tiempo_llegada: agrupar(horas.map((h) => h.horas), [['0-6h', 6], ['6-12h', 12], ['12-24h', 24], ['24h+', Infinity]]) };
}

/** Las detenciones solo se registran para tractocamiones. */
export async function graficasCamionesDetenidos() {
  const filas = await consultar<{ motivo: string; horas: number }>(`
    SELECT d.motivo, (UNIX_TIMESTAMP(NOW()) - UNIX_TIMESTAMP(d.fecha_inicio)) / 3600 AS horas
    FROM rep_detenciones d
    INNER JOIN fleet_economicos fe ON fe.id_economico = d.id_economico
    LEFT JOIN (${VIAJE_HOY}) hoy ON hoy.id_economico = d.id_economico
    WHERE d.fecha_fin IS NULL AND hoy.id_economico IS NULL AND fe.activo = 1 AND fe.usuario_borra IS NULL`);
  const conteo = new Map<string, number>();
  for (const { motivo } of filas) conteo.set(motivo, (conteo.get(motivo) ?? 0) + 1);
  return {
    razones: [...conteo].map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor),
    inactividad: agrupar(filas.map((f) => f.horas), [['0-2h', 2], ['2-6h', 6], ['6-12h', 12], ['12h+', Infinity]]),
  };
}

export async function listarUnidades() {
  return consultar<Unidad>(`${SELECT_UNIDADES} ORDER BY ${ORDEN_TIPO}, fe.no_economico`);
}

export async function obtenerUnidad(id: number) {
  const [unidad] = await consultar<Unidad & { modelo: string; placas: string | null }>(`${SELECT_UNIDADES} AND fe.id_economico = :id`, { id });
  if (!unidad) throw new ErrorHttp(404, 'La unidad no existe o está dada de baja');
  const [viaje] = await consultar<{ folio: string; ruta: string; fecha_salida: string; fecha_llegada_estimada: string; estatus: string }>(`
    SELECT fv.folio, tr.ruta, fv.fecha_salida, fv.fecha_llegada_estimada, fv.estatus
    FROM fleet_viajes fv INNER JOIN tra_rutas tr ON tr.id = fv.id_ruta
    WHERE fv.id_economico = :id AND fv.usuario_borra IS NULL
    ORDER BY fv.fecha_salida DESC, fv.id_viaje DESC LIMIT 1`, { id });
  const [orden] = await consultar<{ no_orden: string; razon: string; fecha_ingreso: string; fecha_estimada_entrega: string; estatus: string }>(`
    SELECT o.no_orden, r.razon, o.fecha_ingreso, o.fecha_estimada_entrega, o.estatus
    FROM mtto_ordenes_servicio o INNER JOIN mtto_razon_reparacion r ON r.id = o.id_razon_reparacion
    WHERE o.id_unidad = :id AND o.activo = 1 AND o.estatus <> 'Cerrada'
    ORDER BY o.id DESC LIMIT 1`, { id });
  const documentos = await consultar<{ documento: string; fecha_vencimiento: string }>(
    'SELECT documento, fecha_vencimiento FROM rep_documentos WHERE id_economico = :id ORDER BY fecha_vencimiento', { id });
  return { ...unidad, ultimo_viaje: viaje ?? null, orden_taller: orden ?? null, documentos };
}

export async function distribucionUnidades() {
  return consultar<PuntoGrafica>(`
    SELECT CASE clasificacion WHEN 'Tractocamion' THEN 'TractoCamiones' WHEN 'Caja seca' THEN 'Remolques' WHEN 'Dolly' THEN 'Dollys' ELSE clasificacion END AS nombre,
           COUNT(*) AS valor
    FROM fleet_economicos
    WHERE activo = 1 AND usuario_borra IS NULL
    GROUP BY clasificacion
    ORDER BY CASE clasificacion WHEN 'Tractocamion' THEN 1 WHEN 'Caja seca' THEN 2 ELSE 3 END`);
}

export async function ubicaciones() {
  const unidades = await consultar<{
    id_economico: number; no_economico: string; estado: string; conductor: string | null; destino: string | null;
    latitud: number; longitud: number; distancia_km: number; horas_recorrido: number; fecha_reporte: string;
  }>(`
    SELECT u.id_economico, u.no_economico, u.estado, u.conductor, fvc.destino1 AS destino,
           ub.latitud, ub.longitud, ub.distancia_km, ub.horas_recorrido, ub.fecha_reporte
    FROM rep_ubicaciones ub
    INNER JOIN (${SELECT_UNIDADES}) u ON u.id_economico = ub.id_economico
    LEFT JOIN (${VIAJE_HOY}) hoy ON hoy.id_economico = ub.id_economico
    LEFT JOIN fleet_viaje_config fvc ON fvc.id_viaje_config = hoy.id_viaje_config
    ORDER BY u.no_economico`);
  const activas = unidades.filter((u) => u.estado === 'En viaje');
  const sumar = (campo: 'distancia_km' | 'horas_recorrido') => activas.reduce((s, u) => s + u[campo], 0);
  return {
    activas: activas.length,
    detenidas: unidades.length - activas.length,
    distancia_total_km: Math.round(sumar('distancia_km')),
    tiempo_promedio_horas: activas.length ? Math.round((sumar('horas_recorrido') / activas.length) * 10) / 10 : 0,
    unidades,
  };
}

/** Cuenta valores por rango; cada límite es el máximo (sin incluir) del rango. */
export function agrupar(valores: number[], rangos: Array<[string, number]>): PuntoGrafica[] {
  return rangos.map(([nombre, limite], i) => {
    const minimo = i === 0 ? -Infinity : (rangos[i - 1] as [string, number])[1];
    return { nombre, valor: valores.filter((v) => v >= minimo && v < limite).length };
  });
}
