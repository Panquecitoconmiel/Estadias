import type { Request, Response } from 'express';
import { idSchema } from '../schemas/dashboard.schema';
import * as flotillaService from '../services/flotilla.service';
import { ErrorHttp } from '../utils/errores';

export async function obtenerUnidad(req: Request, res: Response) {
  const parametros = idSchema.safeParse(req.params);
  if (!parametros.success) throw new ErrorHttp(400, 'Identificador no válido');
  res.json({ success: true, data: await flotillaService.obtenerUnidad(parametros.data.id) });
}
