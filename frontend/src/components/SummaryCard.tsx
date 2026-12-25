import type { UseQueryResult } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';

interface Props<T> {
  titulo: string;
  icono: LucideIcon;
  /** Clases de fondo y de color del ícono. */
  fondo: string;
  color: string;
  consulta: UseQueryResult<T, Error>;
  valor: (datos: T) => string;
  detalle?: (datos: T) => string;
  /** RF-010: indicadores cuyas reglas de negocio aún no define el asesor industrial. */
  ejemplo?: boolean;
  abrir: () => void;
}

export function SummaryCard<T>({ titulo, icono: Icono, fondo, color, consulta, valor, detalle, ejemplo, abrir }: Props<T>) {
  const { data, error } = consulta;
  return (
    <button type="button" onClick={abrir} className={`flex min-h-32 w-full flex-col rounded-lg p-5 text-left shadow transition hover:shadow-md ${fondo}`}>
      <span className="flex w-full items-start justify-between gap-2">
        <span className="font-medium text-gray-800">{titulo}</span>
        <Icono className={`h-6 w-6 shrink-0 ${color}`} aria-hidden />
      </span>
      <span className="mt-1 text-2xl font-bold" aria-live="polite">{data !== undefined ? valor(data) : error ? '—' : '...'}</span>
      <span className="mt-1 text-xs text-gray-700">{data !== undefined ? detalle?.(data) : error?.message}</span>
      {ejemplo && <span className="mt-auto pt-2 text-xs text-gray-600">Dato de ejemplo</span>}
    </button>
  );
}
