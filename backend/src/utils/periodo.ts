import { consultar } from '../config/database';

const ETIQUETAS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export interface Mes { clave: string; etiqueta: string }

/** Últimos doce meses, del más antiguo al actual, según la fecha de la base de datos. */
export async function ultimosDoceMeses(): Promise<{ meses: Mes[]; desde: string; actual: string }> {
  const [fila] = await consultar<{ hoy: string }>('SELECT CURDATE() AS hoy');
  if (!fila) throw new Error('La base de datos no devolvió la fecha actual');
  const [anio, mes] = fila.hoy.split('-').map(Number) as [number, number];
  const meses = Array.from({ length: 12 }, (_, i) => {
    const total = anio * 12 + (mes - 1) - 11 + i;
    const m = total % 12;
    return { clave: `${Math.floor(total / 12)}-${String(m + 1).padStart(2, '0')}`, etiqueta: ETIQUETAS[m] as string };
  });
  const [primero, ultimo] = [meses[0] as Mes, meses[11] as Mes];
  return { meses, desde: `${primero.clave}-01`, actual: ultimo.clave };
}

/** Completa con cero los meses sin registros y conserva el orden cronológico. */
export function serieMensual(meses: Mes[], filas: Array<{ mes: string; valor: number }>): Array<{ nombre: string; valor: number }> {
  const porMes = new Map(filas.map((f) => [f.mes, f.valor]));
  return meses.map((m) => ({ nombre: m.etiqueta, valor: porMes.get(m.clave) ?? 0 }));
}
