import type { Columna, Widget } from '@backend/schemas/dashboard.schema';
import {
  CalendarDays, CirclePause, DollarSign, FileText, LayoutDashboard, Map, MapPin, ReceiptText, Settings, Truck, Wrench, type LucideIcon,
} from 'lucide-react';

export type VistaId =
  | 'panel' | 'ubicacion' | 'camiones-viajando' | 'camiones-detenidos' | 'unidades-taller' | 'ingresos'
  | 'egresos' | 'viajes' | 'mantenimientos' | 'parque-vehicular' | 'configuracion' | 'perfil';

export const MENU: Array<{ id: VistaId; texto: string; icono: LucideIcon; soloAdmin?: true }> = [
  { id: 'panel', texto: 'Panel principal', icono: LayoutDashboard },
  { id: 'ubicacion', texto: 'Ubicación de Unidades', icono: MapPin },
  { id: 'camiones-viajando', texto: 'Camiones Viajando', icono: Truck },
  { id: 'camiones-detenidos', texto: 'Camiones Detenidos', icono: CirclePause },
  { id: 'unidades-taller', texto: 'Unidades en Taller', icono: Wrench },
  { id: 'ingresos', texto: 'Ingresos', icono: DollarSign },
  { id: 'egresos', texto: 'Egresos', icono: ReceiptText },
  { id: 'viajes', texto: 'Viajes', icono: Map },
  { id: 'mantenimientos', texto: 'Mantenimientos', icono: CalendarDays },
  { id: 'parque-vehicular', texto: 'Parque vehicular', icono: FileText },
  { id: 'configuracion', texto: 'Configuración', icono: Settings, soloAdmin: true },
];

export const NOMBRE_WIDGET: Record<Widget, string> = {
  'camiones-viajando': 'Camiones viajando',
  'camiones-detenidos': 'Camiones detenidos',
  'unidades-taller': 'Unidades en taller',
  'ingreso-generado': 'Ingreso generado',
  'egreso-unidad': 'Egreso por unidad',
  'viajes-totales': 'Viajes totales',
  'mantenimientos-programados': 'Mantenimientos programados',
  'parque-vehicular': 'Parque vehicular y documentación',
  'distribucion-unidades': 'Distribución de unidades',
  'viajes-por-mes': 'Viajes por mes',
  'listado-unidades': 'Listado de unidades',
  'camiones-viajando-detalle': 'Detalle de camiones viajando',
  'camiones-detenidos-detalle': 'Detalle de camiones detenidos',
};

export const GRUPOS_WIDGET: Array<{ titulo: string; widgets: Widget[] }> = [
  {
    titulo: 'Indicadores',
    widgets: [
      'camiones-viajando', 'camiones-detenidos', 'unidades-taller', 'ingreso-generado',
      'egreso-unidad', 'viajes-totales', 'mantenimientos-programados', 'parque-vehicular',
    ],
  },
  { titulo: 'Gráficas', widgets: ['distribucion-unidades', 'viajes-por-mes'] },
  { titulo: 'Listados', widgets: ['listado-unidades', 'camiones-viajando-detalle', 'camiones-detenidos-detalle'] },
];

export const NOMBRE_COLUMNA: Record<Columna, string> = { unidad: 'ID', tipo: 'Tipo', estado: 'Estado', conductor: 'Conductor' };

export const esDemo = import.meta.env.MODE === 'demo';
