import type { Unidad } from '@backend/services/flotilla.service';
import { useState } from 'react';
import { useDetalleDetenidos, useDetalleViajando, useGraficasDetenidos, useGraficasViajando } from '../hooks/useFlotilla';
import {
  useDetalleEgresos, useDetalleIngresos, useDetalleMantenimientos, useDetalleParqueVehicular, useDetalleTaller, useDetalleViajes,
} from '../hooks/useIndicadores';
import { fecha, fechaHora, moneda, numero } from '../utils/formato';
import { BarChart, PieChart } from './charts';
import { DataTable, type ColumnaTabla } from './DataTable';
import { Consulta, Insignia } from './Estado';
import { Modal } from './Modal';
import { Cifra, Tarjeta } from './Tarjeta';
import { BotonDetalle, Datos, DetalleUnidad, UnitTable } from './UnitTable';

type Viajando = NonNullable<ReturnType<typeof useDetalleViajando>['data']>[number];
type Detenido = NonNullable<ReturnType<typeof useDetalleDetenidos>['data']>[number];
type Viaje = NonNullable<ReturnType<typeof useDetalleViajes>['data']>['ultimos'][number];
type Mantenimiento = NonNullable<ReturnType<typeof useDetalleMantenimientos>['data']>['listado'][number];
type Documento = NonNullable<ReturnType<typeof useDetalleParqueVehicular>['data']>['documentos_por_vencer'][number];

const COLUMNAS_VIAJANDO: ColumnaTabla<Viajando>[] = [
  { clave: 'no', titulo: 'No. económico', valor: (u) => u.no_economico },
  { clave: 'clasificacion', titulo: 'Clasificación', valor: (u) => u.clasificacion },
  { clave: 'modelo', titulo: 'Modelo', valor: (u) => u.modelo },
  { clave: 'placas', titulo: 'Placas', valor: (u) => u.placas },
  { clave: 'operador', titulo: 'Operador', valor: (u) => u.operador },
  { clave: 'ruta', titulo: 'Ruta', valor: (u) => `${u.origen} - ${u.destino}` },
  { clave: 'llegada', titulo: 'Llegada estimada', valor: (u) => u.fecha_llegada_estimada, celda: (u) => fechaHora(u.fecha_llegada_estimada) },
  { clave: 'estatus', titulo: 'Estatus', valor: (u) => u.estatus, celda: (u) => <Insignia estado={u.estatus} /> },
];
const COLUMNAS_DETENIDOS: ColumnaTabla<Detenido>[] = [
  { clave: 'no', titulo: 'No. económico', valor: (u) => u.no_economico },
  { clave: 'clasificacion', titulo: 'Clasificación', valor: (u) => u.clasificacion },
  { clave: 'modelo', titulo: 'Modelo', valor: (u) => u.modelo },
  { clave: 'placas', titulo: 'Placas', valor: (u) => u.placas },
  { clave: 'operador', titulo: 'Operador', valor: (u) => u.operador },
  { clave: 'estatus', titulo: 'Estatus', valor: (u) => u.estatus, celda: (u) => <Insignia estado={u.estatus} /> },
];
const COLUMNA_GASTO: ColumnaTabla<Unidad & { gasto: number }>[] = [
  { clave: 'gasto', titulo: 'Gasto', valor: (u) => u.gasto, celda: (u) => moneda(u.gasto) },
];

export function ListadoViajando() {
  return (
    <Tarjeta titulo="Unidades en Tránsito">
      <Consulta consulta={useDetalleViajando()}>
        {(filas) => <DataTable filas={filas} columnas={COLUMNAS_VIAJANDO} id={(u) => u.id_economico} vacio="No hay camiones viajando hoy" />}
      </Consulta>
    </Tarjeta>
  );
}

export function ListadoDetenidos() {
  const [clasificacion, setClasificacion] = useState('');
  return (
    <Tarjeta titulo="Listado de Unidades Detenidas">
      <Consulta consulta={useDetalleDetenidos()}>
        {(filas) => (
          <>
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Clasificación">
              {[['', 'Todas'], ['Tractocamion', 'Tractocamiones'], ['Caja seca', 'Cajas secas'], ['Dolly', 'Dollys']].map(([valor, texto]) => (
                <button key={valor} type="button" aria-pressed={clasificacion === valor} onClick={() => setClasificacion(valor as string)}
                  className={clasificacion === valor ? 'boton-primario' : 'boton-secundario'}>
                  {texto} ({numero(valor ? filas.filter((f) => f.clasificacion === valor).length : filas.length)})
                </button>
              ))}
            </div>
            <DataTable key={clasificacion} filas={clasificacion ? filas.filter((f) => f.clasificacion === clasificacion) : filas} columnas={COLUMNAS_DETENIDOS}
              id={(u) => u.id_economico} vacio="No hay camiones detenidos hoy" />
          </>
        )}
      </Consulta>
    </Tarjeta>
  );
}

const DOS = 'grid gap-6 lg:grid-cols-2';
const TRES = 'grid gap-4 sm:grid-cols-3';

export function VistaViajando() {
  return (
    <div className="space-y-6">
      <Consulta consulta={useGraficasViajando()}>
        {(g) => (
          <div className={DOS}>
            <Tarjeta titulo="Distribución por Ruta"><PieChart datos={g.por_ruta} /></Tarjeta>
            <Tarjeta titulo="Tiempo Estimado de Llegada"><BarChart datos={g.tiempo_llegada} series={[{ campo: 'valor', nombre: 'Pendientes' }]} /></Tarjeta>
          </div>
        )}
      </Consulta>
      <ListadoViajando />
    </div>
  );
}

export function VistaDetenidos() {
  return (
    <div className="space-y-6">
      <Consulta consulta={useGraficasDetenidos()}>
        {(g) => (
          <div className={DOS}>
            <Tarjeta titulo="Razones de Detención (tractocamiones)"><PieChart datos={g.razones} /></Tarjeta>
            <Tarjeta titulo="Tiempo de Inactividad (tractocamiones)"><BarChart datos={g.inactividad} series={[{ campo: 'valor', nombre: 'Unidades' }]} /></Tarjeta>
          </div>
        )}
      </Consulta>
      <ListadoDetenidos />
    </div>
  );
}

export function VistaTaller() {
  return (
    <Consulta consulta={useDetalleTaller()}>
      {(d) => (
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-3">
            {([['Camiones', d.camiones, 'TractoCamión'], ['Remolques', d.remolques, 'Remolque'], ['Dollys', d.dollys, 'Dolly']] as const).map(([titulo, total, tipo]) => (
              <Tarjeta key={titulo} titulo={titulo}>
                <p className="mb-3 text-center text-2xl font-bold">{total}</p>
                <UnitTable unidades={d.unidades.filter((u) => u.tipo === tipo)} porPagina={8} vacio="Sin unidades en taller" />
              </Tarjeta>
            ))}
          </div>
          <div className={DOS}>
            <Tarjeta titulo="Tipos de Reparación"><PieChart datos={d.tipos_reparacion} /></Tarjeta>
            <Tarjeta titulo="Tiempo Estimado de Reparación"><BarChart datos={d.tiempo_estimado} series={[{ campo: 'valor', nombre: 'Unidades' }]} /></Tarjeta>
          </div>
        </div>
      )}
    </Consulta>
  );
}

export function VistaIngresos() {
  return (
    <Consulta consulta={useDetalleIngresos()}>
      {(d) => (
        <div className="space-y-6">
          <div className={TRES}>
            <Cifra titulo="Total (últimos 12 meses)" valor={moneda(d.total)} color="text-green-700" />
            <Cifra titulo="Este Mes" valor={moneda(d.este_mes)} color="text-blue-600" />
            <Cifra titulo="Promedio por Unidad" valor={moneda(d.promedio_unidad)} color="text-purple-600" />
          </div>
          <Tarjeta titulo="Ingresos por Mes"><BarChart datos={d.por_mes} series={[{ campo: 'valor', nombre: 'Ingresos' }]} formato={moneda} /></Tarjeta>
          <div className={DOS}>
            <Tarjeta titulo="Ingresos por Tipo de Servicio"><PieChart datos={d.por_servicio} formato={moneda} /></Tarjeta>
            <Tarjeta titulo="Unidades con Mayor Ingreso"><BarChart datos={d.por_unidad} series={[{ campo: 'valor', nombre: 'Ingresos' }]} formato={moneda} /></Tarjeta>
          </div>
        </div>
      )}
    </Consulta>
  );
}

export function VistaEgresos() {
  return (
    <Consulta consulta={useDetalleEgresos()}>
      {(d) => (
        <div className="space-y-6">
          <div className={TRES}>
            <Cifra titulo="Total (últimos 12 meses)" valor={moneda(d.total)} color="text-red-600" />
            <Cifra titulo="Este Mes" valor={moneda(d.este_mes)} color="text-red-500" />
            <Cifra titulo="Promedio por Unidad" valor={moneda(d.promedio_unidad)} color="text-orange-600" />
          </div>
          <div className={DOS}>
            <Tarjeta titulo="Egresos por Mes"><BarChart datos={d.por_mes} series={[{ campo: 'valor', nombre: 'Gastos' }]} formato={moneda} /></Tarjeta>
            <Tarjeta titulo="Egresos por Categoría"><PieChart datos={d.por_categoria} formato={moneda} /></Tarjeta>
          </div>
          <Tarjeta titulo="Unidades con Mayor Gasto"><UnitTable unidades={d.mayor_gasto} extra={COLUMNA_GASTO} /></Tarjeta>
        </div>
      )}
    </Consulta>
  );
}

export function VistaViajes() {
  const [abierto, setAbierto] = useState<Viaje | null>(null);
  const [columnas] = useState<ColumnaTabla<Viaje>[]>(() => [
    { clave: 'folio', titulo: 'ID', valor: (v) => v.folio },
    { clave: 'unidad', titulo: 'Unidad', valor: (v) => v.unidad },
    { clave: 'estado', titulo: 'Estado', valor: (v) => v.estado, celda: (v) => <Insignia estado={v.estado} /> },
    { clave: 'conductor', titulo: 'Conductor', valor: (v) => v.conductor },
    { clave: 'acciones', titulo: 'Acciones', celda: (v) => <BotonDetalle de={v.folio} abrir={() => setAbierto(v)} /> },
  ]);
  return (
    <Consulta consulta={useDetalleViajes()}>
      {(d) => (
        <div className="space-y-6">
          <div className={TRES}>
            <Cifra titulo="Total (últimos 12 meses)" valor={numero(d.total)} />
            <Cifra titulo="Este Mes" valor={numero(d.este_mes)} />
            <Cifra titulo="Promedio por Unidad" valor={numero(d.promedio_unidad)} />
          </div>
          <div className={DOS}>
            <Tarjeta titulo="Viajes por Mes"><BarChart datos={d.por_mes} series={[{ campo: 'valor', nombre: 'Viajes' }]} /></Tarjeta>
            <Tarjeta titulo="Viajes por Destino"><PieChart datos={d.por_destino} /></Tarjeta>
          </div>
          <Tarjeta titulo="Últimos Viajes">
            <DataTable filas={d.ultimos} columnas={columnas} id={(v) => v.id_viaje} vacio="No hay viajes registrados" buscador="Buscar viajes..." porPagina={10} />
          </Tarjeta>
          {abierto && (
            <Modal titulo={`Viaje ${abierto.folio}`} cerrar={() => setAbierto(null)}>
              <Datos filas={[
                ['Estado', <Insignia estado={abierto.estado} />], ['Ruta', abierto.ruta], ['Unidad', abierto.unidad], ['Conductor', abierto.conductor ?? 'N/A'],
                ['Servicio', abierto.tipo_servicio], ['Salida', fechaHora(abierto.fecha_salida)],
                [abierto.estado === 'Completado' ? 'Llegada' : 'Llegada estimada', fechaHora(abierto.fecha_llegada_estimada)],
              ]} />
            </Modal>
          )}
        </div>
      )}
    </Consulta>
  );
}

/** Abre el detalle de una unidad desde un listado que no es de unidades. */
function useDetalleUnidad() {
  const [abierta, setAbierta] = useState<{ id_economico: number; no_economico: string } | null>(null);
  return { abrir: setAbierta, modal: abierta && <DetalleUnidad id={abierta.id_economico} nombre={abierta.no_economico} cerrar={() => setAbierta(null)} /> };
}

export function VistaMantenimientos() {
  const { abrir, modal } = useDetalleUnidad();
  const [columnas] = useState<ColumnaTabla<Mantenimiento>[]>(() => [
    { clave: 'unidad', titulo: 'Unidad', valor: (m) => m.no_economico },
    { clave: 'tipo', titulo: 'Mantenimiento', valor: (m) => m.tipo },
    { clave: 'fecha', titulo: 'Fecha programada', valor: (m) => m.fecha_programada, celda: (m) => fecha(m.fecha_programada) },
    { clave: 'acciones', titulo: 'Acciones', celda: (m) => <BotonDetalle de={m.no_economico} abrir={() => abrir(m)} /> },
  ]);
  return (
    <Consulta consulta={useDetalleMantenimientos()}>
      {(d) => (
        <div className="space-y-6">
          <div className={DOS}>
            <Tarjeta titulo="Por Tipo de Mantenimiento"><PieChart datos={d.por_tipo} /></Tarjeta>
            <Tarjeta titulo="Por Fecha Programada"><BarChart datos={d.por_semana} series={[{ campo: 'valor', nombre: 'Mantenimientos' }]} /></Tarjeta>
          </div>
          <Tarjeta titulo={`Próximos Mantenimientos (${d.total})`}>
            <DataTable filas={d.listado} columnas={columnas} id={(m) => m.id} vacio="No hay mantenimientos programados" buscador="Buscar mantenimientos..." />
          </Tarjeta>
          {modal}
        </div>
      )}
    </Consulta>
  );
}

export function VistaParqueVehicular() {
  const { abrir, modal } = useDetalleUnidad();
  const [columnas] = useState<ColumnaTabla<Documento>[]>(() => [
    { clave: 'unidad', titulo: 'Unidad', valor: (d) => d.no_economico },
    { clave: 'documento', titulo: 'Documento', valor: (d) => d.documento },
    { clave: 'fecha', titulo: 'Vence', valor: (d) => d.fecha_vencimiento, celda: (d) => fecha(d.fecha_vencimiento) },
    { clave: 'acciones', titulo: 'Acciones', celda: (d) => <BotonDetalle de={d.no_economico} abrir={() => abrir(d)} /> },
  ]);
  return (
    <Consulta consulta={useDetalleParqueVehicular()}>
      {(d) => (
        <div className="space-y-6">
          <div className={TRES}>
            <Cifra titulo="Unidades Registradas" valor={numero(d.unidades)} />
            <Cifra titulo="Documentos en Regla" valor={numero(d.en_regla)} color="text-green-700" />
            <Cifra titulo="Documentos por Vencer" valor={numero(d.por_vencer)} color="text-red-600" />
          </div>
          <div className={DOS}>
            <Tarjeta titulo="Unidades por Tipo"><PieChart datos={d.por_tipo} /></Tarjeta>
            <Tarjeta titulo="Unidades por Modelo"><BarChart datos={d.por_modelo} series={[{ campo: 'valor', nombre: 'Unidades' }]} /></Tarjeta>
          </div>
          <Tarjeta titulo="Documentos que Vencen en 30 Días">
            <DataTable filas={d.documentos_por_vencer} columnas={columnas} id={(x) => x.id} vacio="Toda la documentación está en regla" buscador="Buscar documentos..." />
          </Tarjeta>
          {modal}
        </div>
      )}
    </Consulta>
  );
}
