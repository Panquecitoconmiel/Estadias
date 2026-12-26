import 'dotenv/config';
import { z } from 'zod';

const SECRETO_DE_EJEMPLO = 'cambia-este-secreto-por-uno-de-al-menos-32-caracteres';

const esquema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string(),
  /** Obligatorio para un servidor remoto como AWS RDS. */
  DB_SSL: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  DB_LOGGING: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  /** Permite crear tablas y escribir datos dummy en una base cuyo nombre no termina en _dummy. */
  DATOS_DUMMY: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  /** Contraseña de las cuentas de prueba. Si falta se usa la que está publicada en el README. */
  CONTRASENA_INICIAL: z.string().min(10, 'debe tener al menos 10 caracteres').optional(),
  JWT_SECRET: z.string().min(32, 'debe tener al menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, 'usa un formato como 30m, 8h o 1d').default('8h'),
}).superRefine((v, ctx) => {
  // El repositorio es público: en internet no sirven los valores que cualquiera puede leer en él.
  if (v.NODE_ENV !== 'production') return;
  if (!v.CONTRASENA_INICIAL) ctx.addIssue({ code: 'custom', path: ['CONTRASENA_INICIAL'], message: 'es obligatoria en producción' });
  if (v.JWT_SECRET === SECRETO_DE_EJEMPLO) ctx.addIssue({ code: 'custom', path: ['JWT_SECRET'], message: 'cambia el valor de ejemplo por uno propio' });
});

const resultado = esquema.safeParse(process.env);
if (!resultado.success) {
  const detalle = resultado.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Variables de entorno inválidas. Revisa tu archivo .env:\n${detalle}`);
  process.exit(1);
}

export const env = resultado.data;
