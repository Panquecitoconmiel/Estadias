import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { manejarErrores, rutaNoEncontrada } from './middlewares/error.middleware';
import routes from './routes';

export const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim().replace(/\/+$/, '')) }));
app.use(express.json({ limit: '50kb' }));
app.use('/api', routes);
app.use(rutaNoEncontrada);
app.use(manejarErrores);
