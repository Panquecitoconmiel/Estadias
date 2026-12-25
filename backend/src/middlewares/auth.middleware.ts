import type { RequestHandler } from 'express';
import type { Rol } from '../types/usuario';
import { ErrorHttp } from '../utils/errores';
import { verificarToken } from '../utils/jwt';

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ');
  if (esquema !== 'Bearer' || !token) throw new ErrorHttp(401, 'Token no proporcionado');
  try {
    req.user = verificarToken(token);
  } catch {
    throw new ErrorHttp(401, 'Token inválido o expirado');
  }
  next();
};

export const requiereRol = (rol: Rol): RequestHandler => (req, _res, next) => {
  if (req.user?.rol !== rol) throw new ErrorHttp(403, 'No tienes permiso para esta acción');
  next();
};
