import { z } from 'zod';

export const loginSchema = z.object(
  {
    username: z.string({ error: 'Usuario y contraseña son requeridos' }).trim().min(1, 'Usuario y contraseña son requeridos').max(20, 'Usuario no válido'),
    password: z.string({ error: 'Usuario y contraseña son requeridos' }).min(1, 'Usuario y contraseña son requeridos').max(72, 'Contraseña no válida'),
  },
  { error: 'Usuario y contraseña son requeridos' },
);

export type Credenciales = z.infer<typeof loginSchema>;
