import { generarDatosDiagrama } from './datos-diagrama';

/**
 * Generador de datos dummy. Es determinista: la misma fecha produce los mismos registros.
 * Los totales se calibran con los valores del reporte técnico (Anexo I): 277 unidades,
 * 850 viajes, $1,250,000 de ingresos, $750,000 de egresos, 16 unidades en taller, etc.
 */
export type Valor = string | number | null;
export type Fila = Record<string, Valor>;
export type Datos = Record<string, Fila[]>;

/** Tablas que se conservan cuando solo se actualizan las fechas de la operación. */
export const TABLAS_DE_ACCESO = [
  'main_perfil', 'main_empresa', 'main_usuario', 'main_usuario_empresa',
  'dashboard_config', 'dashboard_config_perfil', 'audit_logs',
];

export const CONTRASENA_DEMO = 'Demo2026!';

const VIAJES_POR_MES = [61, 64, 66, 68, 69, 71, 72, 73, 73, 75, 78, 80];
const PROGRAMADOS_POR_MES = [66, 68, 71, 72, 74, 76, 77, 78, 79, 81, 84, 88];
const INGRESO_POR_MES = [95, 102, 110, 105, 115, 120, 125, 130, 135, 140, 145, 150];
const EGRESO_POR_MES = [55, 57, 60, 62, 63, 65, 68, 70, 72, 75, 78, 80];
const INGRESO_TOTAL = 1_250_000;
const EGRESO_TOTAL = 750_000;

const SERVICIOS: Array<[string, number]> = [
  ['Transporte de carga general', 52], ['Transporte de carga refrigerada', 28],
  ['Transporte de carga peligrosa', 12], ['Transporte de carga sobredimensionada', 8],
];
const CATEGORIAS_EGRESO: Array<[string, number]> = [
  ['Combustible', 46.6], ['Mantenimiento', 26.6], ['Salarios', 16], ['Peajes', 6.9], ['Otros', 3.9],
];

interface Destino {
  ciudad: string;
  region: string | null;
  lat: number;
  lng: number;
  km: number;
  /** Viajes en el año y viajes en curso hoy. */
  anuales: number;
  hoy: number;
  /** Puntos intermedios para que las posiciones caigan sobre tierra. */
  via: Array<[number, number]>;
}
const ORIGEN: Destino = { ciudad: 'Querétaro', region: null, lat: 20.59, lng: -100.39, km: 0, anuales: 0, hoy: 0, via: [] };
const DESTINOS: Destino[] = [
  { ciudad: 'Ciudad de México', region: 'Sur', lat: 19.43, lng: -99.13, km: 215, anuales: 247, hoy: 11, via: [[20.04, -99.75]] },
  { ciudad: 'Guadalajara', region: 'Oeste', lat: 20.67, lng: -103.35, km: 350, anuales: 178, hoy: 6, via: [[20.67, -101.35]] },
  { ciudad: 'Monterrey', region: 'Norte', lat: 25.67, lng: -100.31, km: 710, anuales: 153, hoy: 8, via: [[22.15, -100.98], [25.42, -101]] },
  { ciudad: 'Tijuana', region: 'Norte', lat: 32.51, lng: -116.95, km: 2580, anuales: 119, hoy: 6, via: [[20.67, -103.35], [24.8, -107.39], [29.07, -110.95], [31.86, -113], [32.6, -115.45]] },
  { ciudad: 'Mérida', region: 'Este', lat: 20.97, lng: -89.62, km: 1530, anuales: 102, hoy: 7, via: [[19.04, -98.2], [18.0, -94.6], [17.99, -92.93], [19.1, -90.6]] },
  { ciudad: 'Chihuahua', region: 'Norte', lat: 28.63, lng: -106.09, km: 1230, anuales: 15, hoy: 1, via: [[22.77, -102.58], [25.54, -103.42]] },
  { ciudad: 'Acapulco', region: 'Sur', lat: 16.86, lng: -99.88, km: 590, anuales: 12, hoy: 1, via: [[19.3, -99.2], [17.55, -99.5]] },
  { ciudad: 'Mazatlán', region: 'Oeste', lat: 23.25, lng: -106.41, km: 830, anuales: 12, hoy: 1, via: [[20.67, -103.35], [21.5, -104.89]] },
  { ciudad: 'Cancún', region: 'Este', lat: 21.16, lng: -86.85, km: 1830, anuales: 12, hoy: 1, via: [[19.04, -98.2], [17.99, -92.93], [18.6, -90.7], [20.9, -88.9]] },
];

const NOMBRES: Array<[string, string, string]> = [
  ['Juan', 'Pérez', ''], ['María', 'López', ''], ['Carlos', 'Gómez', ''], ['Ana', 'Martínez', ''],
  ['Roberto', 'Sánchez', ''], ['Miguel', 'Ángel', ''], ['Carmen', 'Díaz', ''], ['Pedro', 'Ramírez', ''],
  ['Laura', 'Torres', ''], ['José', 'Rodríguez', ''], ['Felipe', 'Morales', ''],
];
const NOMBRES_EXTRA = ['Andrés', 'Beatriz', 'Daniel', 'Elena', 'Fernando', 'Gabriela', 'Héctor', 'Irene', 'Jorge', 'Lucía'];
const APELLIDOS_EXTRA = ['Aguilar', 'Bautista', 'Castillo', 'Domínguez', 'Estrada', 'Fuentes', 'Guerrero'];

const TOTAL_OPERADORES = 50;
const VIAJANDO = 42;

const HORA = 3_600_000;
const DIA = 24 * HORA;
const dos = (n: number) => String(n).padStart(2, '0');
const aFecha = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const aFechaHora = (d: Date) => `${aFecha(d)} ${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
const masDias = (d: Date, dias: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dias, d.getHours(), d.getMinutes());
const centavos = (n: number) => Math.round(n * 100) / 100;

function crearAzar(semilla: number): () => number {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Reparte un total según pesos; la última parte absorbe el redondeo para que la suma sea exacta. */
function repartir(total: number, pesos: number[]): number[] {
  const suma = pesos.reduce((a, b) => a + b, 0);
  const partes = pesos.map((p) => centavos((total * p) / suma));
  const diferencia = total - partes.reduce((a, b) => a + b, 0);
  partes[partes.length - 1] = centavos((partes.at(-1) ?? 0) + diferencia);
  return partes;
}

const repetir = <T,>(pares: Array<[T, number]>): T[] => pares.flatMap(([v, n]) => Array<T>(n).fill(v));

export function generarDatos(ahora: Date, hashContrasena: string): Datos {
  const azar = crearAzar(20260320);
  const entre = (min: number, max: number) => min + azar() * (max - min);
  const mezclar = <T,>(lista: T[]): T[] => {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [copia[i], copia[j]] = [copia[j] as T, copia[i] as T];
    }
    return copia;
  };
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const alta = '2025-01-15 09:00:00';

  // ---- Acceso
  const main_perfil: Fila[] = [
    { id_perfil: 1, perfil: 'ADMINISTRADORES DEL SISTEMA', tipo: 'Administrador' },
    { id_perfil: 2, perfil: 'USUARIO', tipo: 'Usuario' },
    { id_perfil: 3, perfil: 'GERENTE ADMINISTRATIVO', tipo: 'Gerente' },
    { id_perfil: 4, perfil: 'GERENTE DE TRÁFICO', tipo: 'Gerente' },
    { id_perfil: 5, perfil: 'GERENTE DE MANTENIMIENTO', tipo: 'Gerente' },
  ];
  const usuarios: Array<[string, number, string, string]> = [
    ['admin', 1, 'Administrador Demo', 'Administrador del sistema'],
    ['usuario', 2, 'Usuario Demo', 'Consulta'],
    ['g.administrativo', 3, 'Gerente Administrativo Demo', 'Gerente administrativo'],
    ['g.trafico', 4, 'Gerente de Tráfico Demo', 'Gerente de tráfico'],
    ['g.mantenimiento', 5, 'Gerente de Mantenimiento Demo', 'Gerente de mantenimiento'],
  ];
  const main_usuario: Fila[] = usuarios.map(([usuario, id_perfil, nombre, puesto], i) => ({
    id_usuario: i + 1, fecha_creacion: alta, usuario, contrasena: hashContrasena, id_perfil,
    gestion_usuario: id_perfil === 1 ? 1 : 0, acceso_portal_gerencial: 1, activo: 1, nombre_completo: nombre,
    correo_electronico: `${usuario}@ejemplo.com`, puesto,
  }));

  const columnas = JSON.stringify(['unidad', 'tipo', 'estado', 'conductor']);
  const vista = (id_perfil: number, layout: string[], graficas: string[]): Fila => ({
    id_perfil, columnas_visibles: columnas, layout_dashboard: JSON.stringify(layout),
    graficas_visibles: JSON.stringify(graficas), updated_at: alta,
  });
  const ocho = [
    'camiones-viajando', 'camiones-detenidos', 'unidades-taller', 'ingreso-generado',
    'egreso-unidad', 'viajes-totales', 'mantenimientos-programados', 'parque-vehicular',
  ];
  const dashboard_config_perfil: Fila[] = [
    vista(1, [...ocho, 'listado-unidades'], ['distribucion-unidades', 'viajes-por-mes']),
    vista(2, ['camiones-viajando', 'camiones-detenidos', 'viajes-totales', 'parque-vehicular', 'listado-unidades'], ['distribucion-unidades', 'viajes-por-mes']),
    vista(3, ['ingreso-generado', 'egreso-unidad', 'viajes-totales', 'parque-vehicular'], ['viajes-por-mes', 'distribucion-unidades']),
    vista(4, ['camiones-viajando', 'camiones-detenidos', 'viajes-totales', 'camiones-viajando-detalle', 'listado-unidades'], ['viajes-por-mes']),
    vista(5, ['unidades-taller', 'mantenimientos-programados', 'camiones-detenidos', 'parque-vehicular', 'listado-unidades'], ['distribucion-unidades']),
  ];

  // ---- Personal: el registro 1 es "SIN ASIGNAR", igual que en la base original
  const main_personal: Fila[] = [
    { id_personal: 1, codigo_personal: 'P001', nombre: 'SIN', apaterno: 'ASIGNAR', amaterno: null, activo: 'Si' },
  ];
  for (let i = 0; i < TOTAL_OPERADORES; i++) {
    const [nombre, paterno, materno] = NOMBRES[i] ?? [
      NOMBRES_EXTRA[i % 10] as string, APELLIDOS_EXTRA[i % 7] as string, APELLIDOS_EXTRA[(i * 3 + 1) % 7] as string,
    ];
    main_personal.push({
      id_personal: i + 2, tipo: 'Operador', codigo_personal: `OP${String(i + 1).padStart(3, '0')}`, nombre,
      apaterno: paterno, amaterno: materno || null, activo: 'Si', id_empresa: 1, id_puesto: 2,
      ccp_licencia: `DUMMY${1000 + i}`, ccp_licencia_vigencia: aFecha(masDias(hoy, 200 + i * 5)),
    });
  }

  // ---- Unidades: 91 tractocamiones, 130 remolques (cajas secas) y 56 dollys = 277
  const fleet_economicos: Fila[] = [];
  const agregarUnidades = (prefijo: string, desde: number, cantidad: number, clasificacion: string): number[] =>
    Array.from({ length: cantidad }, (_, i) => {
      const id = fleet_economicos.length + 1;
      fleet_economicos.push({
        id_economico: id, no_economico: `${prefijo}-${desde + i}`, modelo: String(2008 + Math.floor(azar() * 18)),
        no_serie: `DUMMY-SERIE-${String(id).padStart(4, '0')}`, clasificacion,
        placas: clasificacion === 'Dolly' ? null : `DM-${String(id).padStart(4, '0')}`, activo: 1, fecha_usuario_ingresa: alta,
      });
      return id;
    });
  const enRuta = agregarUnidades('TR', 1001, VIAJANDO, 'Tractocamion');
  const operativosDetenidos = agregarUnidades('TR', 2001, 8, 'Tractocamion');
  const reserva = agregarUnidades('TR', 2009, 36, 'Tractocamion');
  const tractosTaller = agregarUnidades('TR', 5001, 5, 'Tractocamion');
  agregarUnidades('R', 3001, 122, 'Caja seca');
  const remolquesTaller = agregarUnidades('R', 6001, 8, 'Caja seca');
  agregarUnidades('D', 4001, 53, 'Dolly');
  const dollysTaller = agregarUnidades('D', 7001, 3, 'Dolly');
  const operativos = [...enRuta, ...operativosDetenidos];
  const operadorDe = (idEconomico: number) => operativos.indexOf(idEconomico) + 2;

  // ---- Rutas
  const rep_destinos: Fila[] = [ORIGEN, ...DESTINOS].map((d, i) => ({ id: i + 1, ciudad: d.ciudad, region: d.region, latitud: d.lat, longitud: d.lng }));
  const tra_rutas: Fila[] = DESTINOS.map((d, i) => ({
    id: i + 1, ruta: `${ORIGEN.ciudad} - ${d.ciudad}`, id_origen: 1, id_destino: i + 2, distancia_rec: d.km, activo: 1,
  }));

  // ---- Viajes de los últimos doce meses. Los que están en curso salieron en los últimos cuatro días.
  const meses = Array.from({ length: 12 }, (_, i) => new Date(hoy.getFullYear(), hoy.getMonth() - 11 + i, 1));
  const indiceMes = (d: Date) => meses.findIndex((m) => m.getFullYear() === d.getFullYear() && m.getMonth() === d.getMonth());
  interface Borrador { salida: Date; llegada: Date; destino: number; unidad: number; enCurso: boolean }

  const llegadas = mezclar(repetir<[number, number]>([[[1, 5.5], 8], [[6.5, 11.5], 14], [[12.5, 23], 12], [[25, 48], 8]]));
  const destinosHoy = mezclar(repetir(DESTINOS.map((d, i): [number, number] => [i, d.hoy])));
  const borradores: Borrador[] = enRuta.map((unidad, i) => {
    const destino = destinosHoy[i] as number;
    const [min, max] = llegadas[i] as [number, number];
    const diasEnRuta = Math.min(4, Math.floor((DESTINOS[destino] as Destino).km / 600));
    return {
      unidad, destino, enCurso: true, salida: masDias(new Date(Math.min(hoy.getTime() + 6 * HORA, ahora.getTime())), -diasEnRuta),
      llegada: new Date(ahora.getTime() + entre(min, max) * HORA),
    };
  });
  const faltantes = [...VIAJES_POR_MES];
  for (const b of borradores) {
    const mes = indiceMes(b.salida);
    faltantes[mes] = (faltantes[mes] ?? 0) - 1;
  }
  // El primer día del mes no hay viajes terminados en ese mes: pasan al anterior.
  if (hoy.getDate() === 1) {
    faltantes[10] = (faltantes[10] ?? 0) + Math.max(0, faltantes[11] ?? 0);
    faltantes[11] = 0;
  }
  const destinosAnuales = mezclar(repetir(DESTINOS.map((d, i): [number, number] => [i, d.anuales - d.hoy])));
  let n = 0;
  faltantes.forEach((cantidad, mes) => {
    const inicio = meses[mes] as Date;
    const finMes = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 0);
    const ultimoDia = mes === 11 ? hoy.getDate() - 1 : finMes.getDate();
    for (let i = 0; i < cantidad; i++) {
      const destino = destinosAnuales[n] as number;
      const salida = new Date(inicio.getFullYear(), inicio.getMonth(), 1 + Math.floor(azar() * ultimoDia), 5 + Math.floor(azar() * 14));
      const duracion = Math.max(4, (DESTINOS[destino] as Destino).km / 55);
      const llegada = new Date(Math.min(salida.getTime() + duracion * HORA, hoy.getTime() - HORA));
      borradores.push({ unidad: operativos[n % operativos.length] as number, destino, salida, llegada, enCurso: false });
      n++;
    }
  });
  borradores.sort((a, b) => a.salida.getTime() - b.salida.getTime());

  // Ingresos: el mes fija el monto y el servicio se asigna al que va más atrasado en su porcentaje.
  const ingresoMensual = repartir(INGRESO_TOTAL, INGRESO_POR_MES);
  const ingresos = new Array<number>(borradores.length).fill(0);
  ingresoMensual.forEach((total, mes) => {
    const indices = borradores.flatMap((b, i) => (indiceMes(b.salida) === mes ? [i] : []));
    const importes = repartir(total, indices.map((i) => 400 + (DESTINOS[(borradores[i] as Borrador).destino] as Destino).km * entre(0.6, 1.2)));
    indices.forEach((i, j) => { ingresos[i] = importes[j] as number; });
  });
  const acumulado = SERVICIOS.map(() => 0);
  const servicioDe = borradores.map((_, i) => {
    let elegido = 0;
    SERVICIOS.forEach(([, pct], s) => {
      const atraso = pct / 100 - (acumulado[s] as number) / INGRESO_TOTAL;
      const [, pctElegido] = SERVICIOS[elegido] as [string, number];
      if (atraso / pct > (pctElegido / 100 - (acumulado[elegido] as number) / INGRESO_TOTAL) / pctElegido) elegido = s;
    });
    acumulado[elegido] = (acumulado[elegido] as number) + (ingresos[i] as number);
    return (SERVICIOS[elegido] as [string, number])[0];
  });

  const fleet_viajes: Fila[] = [];
  const configs: Array<Fila & { fecha_viaje: string }> = [];
  const rep_ingresos: Fila[] = [];
  borradores.forEach((b, i) => {
    const id_viaje = i + 1;
    const destino = DESTINOS[b.destino] as Destino;
    const id_operador = operadorDe(b.unidad);
    fleet_viajes.push({
      id_viaje, folio: `V-${9000 + id_viaje}`, id_ruta: b.destino + 1, id_economico: b.unidad, id_operador,
      tipo_servicio: servicioDe[i] as string, fecha_salida: aFechaHora(b.salida), fecha_llegada_estimada: aFechaHora(b.llegada),
      estatus: b.enCurso ? 'En curso' : 'Completado',
    });
    rep_ingresos.push({ id: id_viaje, id_viaje, fecha: aFecha(b.salida), importe: ingresos[i] as number });
    const fin = b.enCurso ? hoy : b.llegada;
    for (let dia = new Date(b.salida.getFullYear(), b.salida.getMonth(), b.salida.getDate()); dia <= fin; dia = masDias(dia, 1)) {
      configs.push({
        id_viaje, id_economico: b.unidad, id_operador, fecha_viaje: aFecha(dia), origen1: ORIGEN.ciudad,
        destino1: destino.ciudad, estatus: 'EDICION', usuario_ingresa: 'admin',
      });
    }
  });
  // Registro repetido del mismo día, como el de TR-002 en la base original: el portal debe contarlo una vez.
  const repetido = configs.find((c) => c.id_economico === enRuta[1] && c.fecha_viaje === aFecha(hoy));
  if (repetido) configs.push({ ...repetido });
  configs.sort((a, b) => a.fecha_viaje.localeCompare(b.fecha_viaje));
  const fleet_viaje_config: Fila[] = configs.map((c, i) => ({ id_viaje_config: i + 1, ...c }));

  const rep_viajes_programados: Fila[] = meses.map((m, i) => ({ mes: aFecha(m).slice(0, 7), programados: PROGRAMADOS_POR_MES[i] as number }));

  // ---- Egresos: un registro por unidad operativa, mes y categoría
  const rep_egresos: Fila[] = [];
  const pesoUnidad = operativos.map(() => entre(0.6, 1.5));
  repartir(EGRESO_TOTAL, EGRESO_POR_MES).forEach((totalMes, mes) => {
    const inicio = meses[mes] as Date;
    const porCategoria = repartir(totalMes, CATEGORIAS_EGRESO.map(([, pct]) => pct));
    CATEGORIAS_EGRESO.forEach(([categoria], c) => {
      repartir(porCategoria[c] as number, pesoUnidad.map((p) => p * entre(0.8, 1.2))).forEach((importe, u) => {
        const dia = mes === 11 ? 1 + (u % hoy.getDate()) : 1 + (u % 28);
        rep_egresos.push({
          id: rep_egresos.length + 1, id_economico: operativos[u] as number, categoria, importe,
          fecha: aFecha(new Date(inicio.getFullYear(), inicio.getMonth(), dia)),
        });
      });
    });
  });

  // ---- Detenciones de los 49 tractocamiones sin viaje
  const detenidos = mezclar([...operativosDetenidos, ...reserva, ...tractosTaller]);
  const horasDetenido = mezclar(repetir<[number, number]>([[[0.2, 1.8], 16], [[2.2, 5.8], 19], [[6.2, 11.5], 8], [[13, 60], 6]]));
  const motivos = repetir([['Descanso conductor', 22], ['Carga/Descarga', 14], ['Mantenimiento preventivo', 8], ['Otros', 5]]);
  const rep_detenciones: Fila[] = detenidos.map((id_economico, i) => {
    const [min, max] = horasDetenido[i] as [number, number];
    return { id: i + 1, id_economico, motivo: motivos[i] as string, fecha_inicio: aFechaHora(new Date(ahora.getTime() - entre(min, max) * HORA)) };
  });

  // ---- Taller: 5 camiones, 8 remolques y 3 dollys
  const mtto_razon_reparacion: Fila[] = ['Mecánico', 'Eléctrico', 'Neumáticos', 'Carrocería'].map((razon, i) => ({ id: i + 1, razon }));
  const razones = mezclar(repetir([[1, 7], [2, 4], [3, 3], [4, 2]]));
  const diasReparacion = mezclar([1, 2, 1, 2, 2, 1, 2, 1, 3, 4, 5, 4, 3, 8, 12, 20]);
  const mtto_ordenes_servicio: Fila[] = [...tractosTaller, ...remolquesTaller, ...dollysTaller].map((id_unidad, i) => {
    const ingreso = new Date(ahora.getTime() - entre(4, 20) * HORA);
    return {
      id: i + 1, id_razon_reparacion: razones[i] as number, fecha_orden: aFechaHora(ingreso), tipo: i % 3 ? 'Correctivo' : 'Preventivo',
      tipo_taller: i % 4 ? 'Interno' : 'Externo', fecha_ingreso: aFechaHora(ingreso),
      fecha_estimada_entrega: aFechaHora(new Date(ingreso.getTime() + (diasReparacion[i] as number) * DIA)),
      id_unidad, no_orden: `OS-${String(i + 1).padStart(4, '0')}`, estatus: i % 2 ? 'Abierta' : 'En proceso', activo: 1,
      id_persona_recibe: 2, id_persona_entrega: 3 + i, id_supervisor: 2, kms_entrada: 120_000 + i * 8_450,
      nivel_combustible: 25 * (1 + (i % 4)), id_proveedor: i % 4 ? null : 3,
    };
  });

  // ---- Mantenimientos programados: 12 en las próximas cuatro semanas
  const tiposMantenimiento = ['Cambio de aceite', 'Revisión de frenos', 'Alineación y balanceo', 'Afinación mayor'];
  const rep_mantenimientos: Fila[] = [...operativosDetenidos, ...enRuta.slice(0, 4)].map((id_economico, i) => ({
    id: i + 1, id_economico, tipo: tiposMantenimiento[(i * 3) % 4 === 0 ? 0 : i % 4] as string,
    fecha_programada: aFecha(masDias(hoy, 1 + Math.floor((i * 27) / 12))), estatus: 'Programado',
  }));

  // ---- Documentos: 12 vencen en los próximos 30 días
  const nombresDocumento = ['Tarjeta de circulación', 'Póliza de seguro', 'Verificación físico-mecánica'];
  const rep_documentos: Fila[] = fleet_economicos.flatMap((u) => nombresDocumento.map((documento) => ({
    id: 0, id_economico: u.id_economico as number, documento, fecha_vencimiento: aFecha(masDias(hoy, 75 + Math.floor(azar() * 280))),
  })));
  mezclar(rep_documentos.map((_, i) => i)).slice(0, 12).forEach((indice, i) => {
    (rep_documentos[indice] as Fila).fecha_vencimiento = aFecha(masDias(hoy, 2 + i * 2));
  });
  rep_documentos.forEach((d, i) => { d.id = i + 1; });

  // ---- Ubicación: 42 en ruta (sobre su trayecto) y 8 detenidas en una ciudad
  const avance = enRuta.map(() => entre(0.2, 0.92));
  const distancias = repartir(12_458, avance.map((a, i) => a * Math.sqrt((DESTINOS[destinosHoy[i] as number] as Destino).km)));
  const horas = repartir(8.5 * VIAJANDO, distancias.map((d) => 3 + d / 60));
  const ubicacion = (id_economico: number, lat: number, lng: number, km: number, h: number): Fila => ({
    id_economico, latitud: Math.round(lat * 1e4) / 1e4, longitud: Math.round(lng * 1e4) / 1e4,
    distancia_km: km, horas_recorrido: h, fecha_reporte: aFechaHora(new Date(ahora.getTime() - entre(1, 14) * 60_000)),
  });
  const rep_ubicaciones: Fila[] = enRuta.map((id, i) => {
    const d = DESTINOS[destinosHoy[i] as number] as Destino;
    const puntos: Array<[number, number]> = [[ORIGEN.lat, ORIGEN.lng], ...d.via, [d.lat, d.lng]];
    const largos = puntos.slice(1).map((p, k) => Math.hypot(p[0] - (puntos[k] as [number, number])[0], p[1] - (puntos[k] as [number, number])[1]));
    let resto = (avance[i] as number) * largos.reduce((a, b) => a + b, 0);
    let tramo = 0;
    while (tramo < largos.length - 1 && resto > (largos[tramo] as number)) resto -= largos[tramo++] as number;
    const [desde, hasta] = [puntos[tramo] as [number, number], puntos[tramo + 1] as [number, number]];
    const f = resto / (largos[tramo] as number);
    return ubicacion(id, desde[0] + (hasta[0] - desde[0]) * f, desde[1] + (hasta[1] - desde[1]) * f, distancias[i] as number, horas[i] as number);
  });
  operativosDetenidos.forEach((id, i) => {
    const d = DESTINOS[i % 5] as Destino;
    const [a, b] = d.via.at(-1) as [number, number];
    const cerca = i < 5 ? 0.02 : 0.12;
    rep_ubicaciones.push(ubicacion(id, d.lat + (a - d.lat) * cerca, d.lng + (b - d.lng) * cerca, 0, 0));
  });

  const ultimoViaje = new Map(fleet_viajes.map((v) => [v.id_economico, v.id_viaje as number]));
  const diagrama = generarDatosDiagrama({
    fecha: (diasAtras) => aFecha(masDias(hoy, -diasAtras)),
    unidades: operativos.map((id) => ({
      id, numero: fleet_economicos[id - 1]?.no_economico as string, operador: operadorDe(id), viaje: ultimoViaje.get(id) as number,
    })),
    ordenes: mtto_ordenes_servicio,
  });

  return {
    main_perfil,
    main_empresa: [{ id_empresa: 1, nombre: 'Transportes Don Trucking (demo)', activo: 1 }],
    main_usuario,
    main_usuario_empresa: main_usuario.map((u, i) => ({ id: i + 1, id_usuario: u.id_usuario as number, id_empresa: 1 })),
    dashboard_config_perfil,
    main_personal, fleet_economicos, rep_destinos, tra_rutas, fleet_viajes, fleet_viaje_config,
    mtto_razon_reparacion, mtto_ordenes_servicio, rep_detenciones, rep_ingresos, rep_egresos, rep_viajes_programados,
    rep_mantenimientos, rep_documentos, rep_ubicaciones,
    ...diagrama,
  };
}
