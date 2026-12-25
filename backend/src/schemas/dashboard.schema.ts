import { z } from 'zod';

export const TARJETAS = [
  'camiones-viajando', 'camiones-detenidos', 'unidades-taller', 'ingreso-generado',
  'egreso-unidad', 'viajes-totales', 'mantenimientos-programados', 'parque-vehicular',
] as const;
export const GRAFICAS = ['distribucion-unidades', 'viajes-por-mes'] as const;
export const LISTADOS = ['listado-unidades', 'camiones-viajando-detalle', 'camiones-detenidos-detalle'] as const;
export const COLUMNAS = ['unidad', 'tipo', 'estado', 'conductor'] as const;

const widgets = z.enum([...TARJETAS, ...GRAFICAS, ...LISTADOS], { error: 'Hay un widget que no existe' });
const columnas = z.enum(COLUMNAS, { error: 'Hay una columna que no existe' });

export const vistaSchema = z.object(
  {
    widgets: z.array(widgets, { error: 'Widgets requeridos' }).min(1, 'Elige al menos un indicador o gráfica'),
    columns: z.array(columnas, { error: 'Columnas requeridas' }).min(1, 'Elige al menos una columna'),
  },
  { error: 'Widgets requeridos' },
).transform((v) => ({ widgets: [...new Set(v.widgets)], columns: [...new Set(v.columns)] }));

export const idSchema = z.object({ id: z.coerce.number({ error: 'Identificador no válido' }).int('Identificador no válido').positive('Identificador no válido') });

export type Widget = z.infer<typeof widgets>;
export type Columna = z.infer<typeof columnas>;
export type Vista = z.infer<typeof vistaSchema>;
