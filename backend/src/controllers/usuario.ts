import type { Request } from 'express';
import type { UsuarioToken } from '../types/usuario';
import { ErrorHttp } from '../utils/errores';

export function usuarioDe(req: Request): UsuarioToken {
  if (!req.user) throw new ErrorHttp(401, 'Token no proporcionado');
  return req.user;
}
