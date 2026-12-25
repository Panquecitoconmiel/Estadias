/** Sustituye a utils/api.ts en la demo: llama directo a los servicios del backend con las mismas rutas. */
import { loginSchema } from '@backend/schemas/auth.schema';
import { vistaSchema } from '@backend/schemas/dashboard.schema';
import * as auth from '@backend/services/auth.service';
import * as dashboard from '@backend/services/dashboard.service';
import * as egresos from '@backend/services/egresos.service';
import * as flotilla from '@backend/services/flotilla.service';
import * as ingresos from '@backend/services/ingresos.service';
import * as mantenimientos from '@backend/services/mantenimientos.service';
import * as parque from '@backend/services/parque-vehicular.service';
import * as taller from '@backend/services/taller.service';
import * as viajes from '@backend/services/viajes.service';
import type { UsuarioToken } from '@backend/types/usuario';
import { ErrorHttp } from '@backend/utils/errores';
import type { ZodType } from 'zod';
import type { Metodo } from '../utils/api';
import { obtenerToken } from '../utils/auth';
import { ErrorApi } from '../utils/errorApi';
import { verificarToken } from './jwt';

const CONSULTAS: Record<string, () => Promise<unknown>> = {
  '/flotilla/camiones-viajando': flotilla.contarCamionesViajando,
  '/flotilla/camiones-viajando/detalle': flotilla.detalleCamionesViajando,
  '/flotilla/camiones-viajando/graficas': flotilla.graficasCamionesViajando,
  '/flotilla/camiones-detenidos': flotilla.contarCamionesDetenidos,
  '/flotilla/camiones-detenidos/detalle': flotilla.detalleCamionesDetenidos,
  '/flotilla/camiones-detenidos/graficas': flotilla.graficasCamionesDetenidos,
  '/flotilla/unidades': flotilla.listarUnidades,
  '/flotilla/distribucion': flotilla.distribucionUnidades,
  '/flotilla/ubicaciones': flotilla.ubicaciones,
  '/taller': taller.resumen, '/taller/detalle': taller.detalle,
  '/ingresos': ingresos.resumen, '/ingresos/detalle': ingresos.detalle,
  '/egresos': egresos.resumen, '/egresos/detalle': egresos.detalle,
  '/viajes': viajes.resumen, '/viajes/detalle': viajes.detalle, '/viajes/por-mes': viajes.porMes,
  '/mantenimientos': mantenimientos.resumen, '/mantenimientos/detalle': mantenimientos.detalle,
  '/parque-vehicular': parque.resumen, '/parque-vehicular/detalle': parque.detalle,
};

function validar<T>(esquema: ZodType<T>, cuerpo: unknown): T {
  const resultado = esquema.safeParse(cuerpo);
  if (!resultado.success) throw new ErrorHttp(400, resultado.error.issues[0]?.message ?? 'Datos no válidos');
  return resultado.data;
}

function usuarioActual(): UsuarioToken {
  try {
    return verificarToken(obtenerToken() ?? '');
  } catch {
    throw new ErrorHttp(401, 'Token inválido o expirado');
  }
}

async function atender(metodo: Metodo, ruta: string, cuerpo: unknown): Promise<unknown> {
  if (ruta === '/auth/login') return auth.login(validar(loginSchema, cuerpo));
  const usuario = usuarioActual();
  if (ruta === '/auth/me') return auth.obtenerPerfil(usuario.id_usuario);
  if (ruta === '/dashboard/me') {
    if (metodo === 'PUT') return dashboard.guardarVista(usuario.id_usuario, validar(vistaSchema, cuerpo));
    return metodo === 'DELETE' ? dashboard.restablecerVista(usuario.id_usuario) : dashboard.obtenerVista(usuario.id_usuario);
  }
  if (ruta.startsWith('/dashboard/perfiles')) {
    if (usuario.rol !== 'admin') throw new ErrorHttp(403, 'No tienes permiso para esta acción');
    if (metodo === 'GET') return dashboard.listarVistasPerfil();
    return dashboard.guardarVistaPerfil(Number(ruta.split('/')[3]), validar(vistaSchema, cuerpo), usuario.id_usuario);
  }
  const unidad = /^\/flotilla\/unidades\/(\d+)$/.exec(ruta);
  if (unidad) return flotilla.obtenerUnidad(Number(unidad[1]));
  const consulta = CONSULTAS[ruta];
  if (!consulta) throw new ErrorHttp(404, 'Ruta no encontrada');
  return consulta();
}

export async function api<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T> {
  try {
    return (await atender(metodo, ruta, cuerpo)) as T;
  } catch (error) {
    if (error instanceof ErrorHttp) throw new ErrorApi(error.status, error.message);
    console.error(error);
    throw new ErrorApi(500, 'No se pudo consultar la base de datos de la demostración.');
  }
}
