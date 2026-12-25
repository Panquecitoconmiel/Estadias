import type * as flotilla from '@backend/services/flotilla.service';
import { useQuery } from '@tanstack/react-query';
import { api } from '../utils/api';

type Respuesta<F extends (...args: never[]) => Promise<unknown>> = Awaited<ReturnType<F>>;

/** La operación cambia durante el día: estas consultas se repiten cada minuto. */
const EN_VIVO = { refetchInterval: 60_000 };

const useFlotilla = <T>(ruta: string) =>
  useQuery({ queryKey: ['flotilla', ruta], queryFn: () => api<T>('GET', `/flotilla/${ruta}`), ...EN_VIVO });

export const useCamionesViajando = () => useFlotilla<Respuesta<typeof flotilla.contarCamionesViajando>>('camiones-viajando');
export const useCamionesDetenidos = () => useFlotilla<Respuesta<typeof flotilla.contarCamionesDetenidos>>('camiones-detenidos');
export const useDetalleViajando = () => useFlotilla<Respuesta<typeof flotilla.detalleCamionesViajando>>('camiones-viajando/detalle');
export const useDetalleDetenidos = () => useFlotilla<Respuesta<typeof flotilla.detalleCamionesDetenidos>>('camiones-detenidos/detalle');
export const useGraficasViajando = () => useFlotilla<Respuesta<typeof flotilla.graficasCamionesViajando>>('camiones-viajando/graficas');
export const useGraficasDetenidos = () => useFlotilla<Respuesta<typeof flotilla.graficasCamionesDetenidos>>('camiones-detenidos/graficas');
export const useUnidades = () => useFlotilla<Respuesta<typeof flotilla.listarUnidades>>('unidades');
export const useUnidad = (id: number) => useFlotilla<Respuesta<typeof flotilla.obtenerUnidad>>(`unidades/${id}`);
export const useDistribucion = () => useFlotilla<Respuesta<typeof flotilla.distribucionUnidades>>('distribucion');
export const useUbicaciones = () => useFlotilla<Respuesta<typeof flotilla.ubicaciones>>('ubicaciones');
