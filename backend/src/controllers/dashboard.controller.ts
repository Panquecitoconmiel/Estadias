import type { Request, Response } from 'express';
import { idSchema, type Vista } from '../schemas/dashboard.schema';
import * as dashboardService from '../services/dashboard.service';
import { ErrorHttp } from '../utils/errores';
import { usuarioDe } from './usuario';

export async function obtener(req: Request, res: Response) {
  res.json({ success: true, data: await dashboardService.obtenerVista(usuarioDe(req).id_usuario) });
}

export async function guardar(req: Request, res: Response) {
  res.json({ success: true, data: await dashboardService.guardarVista(usuarioDe(req).id_usuario, req.body as Vista) });
}

export async function restablecer(req: Request, res: Response) {
  res.json({ success: true, data: await dashboardService.restablecerVista(usuarioDe(req).id_usuario) });
}

export async function guardarPerfil(req: Request, res: Response) {
  const parametros = idSchema.safeParse(req.params);
  if (!parametros.success) throw new ErrorHttp(400, 'Identificador no válido');
  const data = await dashboardService.guardarVistaPerfil(parametros.data.id, req.body as Vista, usuarioDe(req).id_usuario);
  res.json({ success: true, data });
}
