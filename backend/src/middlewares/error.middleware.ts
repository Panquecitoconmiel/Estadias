import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ErrorHttp } from '../utils/errores';

export const rutaNoEncontrada: RequestHandler = (_req, res) => {
  res.status(404).json({ success: false, message: 'Ruta no encontrada' });
};

export const manejarErrores: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ErrorHttp) {
    res.status(error.status).json({ success: false, message: error.message });
    return;
  }
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ success: false, message: 'El cuerpo de la petición no es un JSON válido' });
    return;
  }
  console.error(error);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
};
