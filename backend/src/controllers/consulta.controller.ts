import type { RequestHandler } from 'express';

/** Controlador para los endpoints GET sin parámetros: ejecuta el servicio y responde en JSON. */
export const responder = (servicio: () => Promise<unknown>): RequestHandler => async (_req, res) => {
  res.json({ success: true, data: await servicio() });
};
