import type { UseQueryResult } from '@tanstack/react-query';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export function Cargando({ texto = 'Cargando...' }: { texto?: string }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-gray-600">
      <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> {texto}
    </p>
  );
}

export function MensajeError({ error, reintentar }: { error: Error; reintentar?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md bg-red-50 p-4 text-sm text-red-800">
      <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
      <span className="flex-1">{error.message}</span>
      {reintentar && <button type="button" className="font-medium underline" onClick={reintentar}>Reintentar</button>}
    </div>
  );
}

/** Muestra carga, error o contenido según el estado de la consulta de TanStack Query. */
export function Consulta<T>({ consulta, children }: { consulta: UseQueryResult<T, Error>; children: (datos: T) => ReactNode }) {
  if (consulta.data !== undefined) return <>{children(consulta.data)}</>;
  if (consulta.error) return <MensajeError error={consulta.error} reintentar={() => void consulta.refetch()} />;
  return <Cargando />;
}

const COLORES: Record<string, string> = {
  'En viaje': 'bg-green-100 text-green-800',
  'En curso': 'bg-green-100 text-green-800',
  Detenido: 'bg-yellow-100 text-yellow-800',
  'En taller': 'bg-red-100 text-red-800',
};

export function Insignia({ estado }: { estado: string }) {
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORES[estado] ?? 'bg-gray-100 text-gray-800'}`}>{estado}</span>;
}
