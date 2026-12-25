import type { Columna } from '@backend/schemas/dashboard.schema';
import type { Unidad } from '@backend/services/flotilla.service';
import { useMemo, useState, type ReactNode } from 'react';
import { useUnidad } from '../hooks/useFlotilla';
import { NOMBRE_COLUMNA } from '../utils/catalogo';
import { fecha, fechaHora } from '../utils/formato';
import { DataTable, type ColumnaTabla } from './DataTable';
import { Consulta, Insignia } from './Estado';
import { Modal } from './Modal';

const TODAS: Columna[] = ['unidad', 'tipo', 'estado', 'conductor'];

export function BotonDetalle({ de, abrir }: { de: string; abrir: () => void }) {
  return <button type="button" className="font-medium text-blue-700 hover:underline" aria-label={`Ver detalles de ${de}`} onClick={abrir}>Ver detalles</button>;
}

interface Props<T extends Unidad> { unidades: T[]; columnas?: Columna[]; extra?: ColumnaTabla<T>[]; porPagina?: number; vacio?: string }

export function UnitTable<T extends Unidad>({ unidades, columnas = TODAS, extra, porPagina, vacio = 'No hay unidades registradas' }: Props<T>) {
  const [abierta, setAbierta] = useState<Unidad | null>(null);
  const definicion = useMemo(() => {
    const base: Record<Columna, ColumnaTabla<T>> = {
      unidad: { clave: 'unidad', titulo: NOMBRE_COLUMNA.unidad, valor: (u) => u.no_economico },
      tipo: { clave: 'tipo', titulo: NOMBRE_COLUMNA.tipo, valor: (u) => u.tipo },
      estado: { clave: 'estado', titulo: NOMBRE_COLUMNA.estado, valor: (u) => u.estado, celda: (u) => <Insignia estado={u.estado} /> },
      conductor: { clave: 'conductor', titulo: NOMBRE_COLUMNA.conductor, valor: (u) => u.conductor },
    };
    const acciones: ColumnaTabla<T> = { clave: 'acciones', titulo: 'Acciones', celda: (u) => <BotonDetalle de={u.no_economico} abrir={() => setAbierta(u)} /> };
    return [...columnas.map((c) => base[c]), ...(extra ?? []), acciones];
  }, [columnas, extra]);
  return (
    <>
      <DataTable filas={unidades} columnas={definicion} id={(u) => u.id_economico} vacio={vacio} porPagina={porPagina} />
      {abierta && <DetalleUnidad id={abierta.id_economico} nombre={abierta.no_economico} cerrar={() => setAbierta(null)} />}
    </>
  );
}

export function Datos({ filas }: { filas: Array<[string, ReactNode]> }) {
  return (
    <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-2 text-sm">
      {filas.map(([nombre, valor]) => (
        <div key={nombre} className="contents"><dt className="text-gray-600">{nombre}</dt><dd className="font-medium">{valor}</dd></div>
      ))}
    </dl>
  );
}

export function DetalleUnidad({ id, nombre, cerrar }: { id: number; nombre: string; cerrar: () => void }) {
  const consulta = useUnidad(id);
  return (
    <Modal titulo={`Unidad ${nombre}`} cerrar={cerrar}>
      <Consulta consulta={consulta}>
        {(u) => (
          <div className="space-y-5">
            <Datos filas={[
              ['Tipo', u.tipo], ['Estado', <Insignia estado={u.estado} />], ['Modelo', u.modelo],
              ['Placas', u.placas ?? 'N/A'], ['Conductor', u.conductor ?? 'N/A'],
            ]} />
            {u.ultimo_viaje && (
              <section>
                <h3 className="mb-2 font-semibold">{u.ultimo_viaje.estatus === 'En curso' ? 'Viaje actual' : 'Último viaje'}</h3>
                <Datos filas={[
                  ['Folio', u.ultimo_viaje.folio], ['Ruta', u.ultimo_viaje.ruta], ['Salida', fechaHora(u.ultimo_viaje.fecha_salida)],
                  ['Llegada', fechaHora(u.ultimo_viaje.fecha_llegada_estimada)],
                ]} />
              </section>
            )}
            {u.orden_taller && (
              <section>
                <h3 className="mb-2 font-semibold">Orden de taller</h3>
                <Datos filas={[
                  ['Orden', u.orden_taller.no_orden], ['Reparación', u.orden_taller.razon], ['Ingreso', fechaHora(u.orden_taller.fecha_ingreso)],
                  ['Entrega estimada', fechaHora(u.orden_taller.fecha_estimada_entrega)],
                ]} />
              </section>
            )}
            <section>
              <h3 className="mb-2 font-semibold">Vencimiento de documentos</h3>
              <Datos filas={u.documentos.map((d) => [d.documento, fecha(d.fecha_vencimiento)])} />
            </section>
          </div>
        )}
      </Consulta>
    </Modal>
  );
}
