import type { Datos, Fila } from './datos';

interface Contexto {
  fecha: (diasAtras: number) => string;
  /** Unidades operativas con su operador y su último viaje. */
  unidades: Array<{ id: number; numero: string; operador: number; viaje: number }>;
  ordenes: Fila[];
}

const IVA = 0.16;
const centavos = (n: number) => Math.round(n * 100) / 100;

/** Datos dummy de las tablas del diagrama que el portal aún no consulta. */
export function generarDatosDiagrama({ fecha, unidades, ordenes }: Contexto): Datos {
  const proveedores = [['Combustibles Demo', 'Combustible'], ['Refacciones Demo', 'Refacciones'], ['Taller Externo Demo', 'Taller']];
  const main_proveedor: Fila[] = proveedores.map(([nombre, tipo], i) => ({
    id_proveedor: i + 1, nombre: nombre as string, rfc: `DUM01010${i + 1}XX0`, ciudad: 'Querétaro', correo: `proveedor${i + 1}@ejemplo.com`,
    dias_credito: 15 * (i + 1), ccp_pais: 1, ccp_estado: 1, ccp_municipio: 1, ccp_localidad: 1, ccp_colonia: 1, ccp_codigo_postal: 1,
    transporte_propio: 0, activo: 1, tipo: tipo as string,
  }));

  const mtto_control_combustible: Fila[] = unidades.map((u, i) => {
    const cantidad = 180 + ((i * 37) % 220);
    const precio = 22.5;
    const subtotal = centavos(cantidad * precio);
    const iva = centavos(subtotal * IVA);
    return {
      id: i + 1, fecha: fecha(i % 14), folio: `COMB-${1001 + i}`, estatus: 'Activo', cantidad, tipo: 'Diesel', id_proveedor: 1,
      tipo_carga: i % 3 ? 'Externa' : 'Interna', precio, subtotal, iva, ieps: 0, total: centavos(subtotal + iva), id_viaje: u.viaje, id_unidad: u.id,
      usuario_ingresa: 'admin', fecha_usuario_ingresa: `${fecha(i % 14)} 08:00:00`,
    };
  });

  const fallas = ['Frenos', 'Luces', 'Fuga de aire', 'Neumático', 'Batería'];
  const mtto_reporte_fallas: Fila[] = unidades.slice(0, 15).map((u, i) => ({
    id: i + 1, economico: u.numero, fecha: `${fecha(i)} 07:30:00`, usuario_ingresa: 'admin', fecha_usuario_ingresa: fecha(i),
    id_tipo_falla: fallas[i % fallas.length] as string, estatus: ['Pendiente', 'En proceso', 'Atendido'][i % 3] as string, activo: 1,
  }));

  const liquidados = unidades.slice(0, 20);
  const conceptos = [1800, 450];
  const tra_liquidaciones: Fila[] = liquidados.map((u, i) => ({
    id: i + 1, id_personal: u.operador, fecha: fecha(i % 7), estatus: i % 4 ? 'Pagada' : 'Pendiente', activo: 1,
  }));
  const tra_liquidaciones_detalle: Fila[] = liquidados.flatMap((u, i) => conceptos.map((base, c) => {
    const monto = base + i * 25;
    const iva = centavos(monto * IVA);
    return {
      id: i * conceptos.length + c + 1, id_liquidacion: i + 1, id_viaje: u.viaje, id_concepto: c + 1, cantidad: 1, monto, iva,
      total: centavos(monto + iva), activo: 1,
    };
  }));

  return {
    mtto_areas: ['Motor', 'Eléctrico', 'Suspensión', 'Carrocería'].map((area, i) => ({ id: i + 1, area, activo: 1 })),
    mtto_ordenes_servicio_detalle: ordenes.map((o, i) => ({
      id: i + 1, id_orden_servicio: o.id as number, id_actividad: 1 + (i % 4), fecha_inicio: o.fecha_ingreso as string,
      fecha_termino: o.fecha_estimada_entrega as string, fecha_real_inicio: o.fecha_ingreso as string, taller_tipo: o.tipo_taller as string,
      avance: (i * 15) % 90, terminado: 0, activo: 1, responsable: o.id_supervisor as number,
    })),
    main_proveedor, mtto_control_combustible, mtto_reporte_fallas,
    main_documentos: [['Tarjeta de circulación', 365], ['Póliza de seguro', 365], ['Verificación físico-mecánica', 180]].map(([documento, dias], i) => ({
      id: i + 1, documento: documento as string, tiene_vigencia: 1, dias_vigencia: dias as number, aplica_para: 'Unidad', activo: 1,
    })),
    main_contratista: [1, 2, 3].map((n) => ({ id_contratista: n, contratista: `Contratista Demo ${n}`, telefono: `555000000${n}`, nombre_contacto: `Contacto Demo ${n}`, activo: 1 })),
    alm_almacen: ['Refacciones', 'Llantas'].map((almacen, i) => ({ id_almacen: i + 1, id_empresa: 1, almacen, tipo: 'General', ubicacion: 'Querétaro', activo: 1 })),
    alm_seccion_almacen: ['A', 'B', 'C', 'D'].map((s, i) => ({ id_seccion: i + 1, id_almacen: 1 + (i % 2), seccion: `Sección ${s}` })),
    tra_liquidaciones, tra_liquidaciones_detalle,
    rh_salario: [['OPE', 'Operador', 520], ['MEC', 'Mecánico', 480], ['ADM', 'Administrativo', 450]].map(([clave, nombre, salario], i) => ({
      id_salario: i + 1, fecha: `${fecha(300)} 09:00:00`, fecha_aplicacion: fecha(300), id_empresa: 1, clave: clave as string,
      nombre: nombre as string, salario: salario as number, salario_integrado: centavos((salario as number) * 1.05), tipo_salario: 'Fijo', activo: 1,
    })),
    cxp_pagos_recepcion: Array.from({ length: 12 }, (_, i) => ({
      id_pago_recepcion: i + 1, no_recepcion: `REC-${501 + i}`, id_proveedor: 1 + (i % 3), fecha_pago: `${fecha(i * 5)} 12:00:00`,
      id_forma_pago: 1 + (i % 2), importe_pago: 2500 + i * 310, referencia: `DUMMY-${i + 1}`, es_anticipo: 0,
    })),
  };
}
