import type { Request, Response } from 'express';
import type { Credenciales } from '../schemas/auth.schema';
import * as authService from '../services/auth.service';
import { usuarioDe } from './usuario';

export async function login(req: Request, res: Response) {
  res.json({ success: true, data: await authService.login(req.body as Credenciales) });
}

export async function me(req: Request, res: Response) {
  res.json({ success: true, data: await authService.obtenerPerfil(usuarioDe(req).id_usuario) });
}
