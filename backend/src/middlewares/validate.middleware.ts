import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ErrorHttp } from '../utils/errores';

/** Valida el cuerpo con ZOD y lo reemplaza por el resultado ya tipado. */
export const validar = (esquema: ZodType): RequestHandler => (req, _res, next) => {
  const resultado = esquema.safeParse(req.body);
  if (!resultado.success) throw new ErrorHttp(400, resultado.error.issues[0]?.message ?? 'Datos no válidos');
  req.body = resultado.data;
  next();
};
