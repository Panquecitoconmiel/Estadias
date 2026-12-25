import type * as egresos from '@backend/services/egresos.service';
import type * as ingresos from '@backend/services/ingresos.service';
import type * as mantenimientos from '@backend/services/mantenimientos.service';
import type * as parque from '@backend/services/parque-vehicular.service';
import type * as taller from '@backend/services/taller.service';
import type * as viajes from '@backend/services/viajes.service';
import { useQuery } from '@tanstack/react-query';
import { api } from '../utils/api';

type Respuesta<F extends () => Promise<unknown>> = Awaited<ReturnType<F>>;

const useIndicador = <T>(ruta: string) => useQuery({ queryKey: ['indicador', ruta], queryFn: () => api<T>('GET', `/${ruta}`) });

export const useTaller = () => useIndicador<Respuesta<typeof taller.resumen>>('taller');
export const useDetalleTaller = () => useIndicador<Respuesta<typeof taller.detalle>>('taller/detalle');
export const useIngresos = () => useIndicador<Respuesta<typeof ingresos.resumen>>('ingresos');
export const useDetalleIngresos = () => useIndicador<Respuesta<typeof ingresos.detalle>>('ingresos/detalle');
export const useEgresos = () => useIndicador<Respuesta<typeof egresos.resumen>>('egresos');
export const useDetalleEgresos = () => useIndicador<Respuesta<typeof egresos.detalle>>('egresos/detalle');
export const useViajes = () => useIndicador<Respuesta<typeof viajes.resumen>>('viajes');
export const useDetalleViajes = () => useIndicador<Respuesta<typeof viajes.detalle>>('viajes/detalle');
export const useViajesPorMes = () => useIndicador<Respuesta<typeof viajes.porMes>>('viajes/por-mes');
export const useMantenimientos = () => useIndicador<Respuesta<typeof mantenimientos.resumen>>('mantenimientos');
export const useDetalleMantenimientos = () => useIndicador<Respuesta<typeof mantenimientos.detalle>>('mantenimientos/detalle');
export const useParqueVehicular = () => useIndicador<Respuesta<typeof parque.resumen>>('parque-vehicular');
export const useDetalleParqueVehicular = () => useIndicador<Respuesta<typeof parque.detalle>>('parque-vehicular/detalle');
