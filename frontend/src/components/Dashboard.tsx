import type { Widget } from '@backend/schemas/dashboard.schema';
import { CalendarDays, CirclePause, DollarSign, Map, MapPin, ReceiptText, Settings2, Truck, Wrench } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useCamionesDetenidos, useCamionesViajando, useDistribucion, useUnidades } from '../hooks/useFlotilla';
import { useEgresos, useIngresos, useMantenimientos, useParqueVehicular, useTaller, useViajes, useViajesPorMes } from '../hooks/useIndicadores';
import { useGuardarMiVista, useMiVista } from '../hooks/useVista';
import type { VistaId } from '../utils/catalogo';
import { moneda, numero } from '../utils/formato';
import { BarChart, PieChart } from './charts';
import { ListadoDetenidos, ListadoViajando } from './DetailView';
import { EditorVista } from './EditorVista';
import { Consulta } from './Estado';
import { Modal } from './Modal';
import { Tarjeta } from './Tarjeta';
import { SummaryCard } from './SummaryCard';
import { UnitTable } from './UnitTable';

type Ir = (vista: VistaId) => void;

// Cada widget es un componente para que solo se consulte lo que el usuario eligió ver.
const TARJETAS: Array<[Widget, (p: { ir: Ir }) => ReactNode]> = [
  ['camiones-viajando', function Viajando({ ir }) {
    return <SummaryCard titulo="Camiones Viajando" icono={Truck} fondo="bg-green-100" color="text-green-600" consulta={useCamionesViajando()} valor={(d) => numero(d.camiones_viajando)} abrir={() => ir('camiones-viajando')} />;
  }],
  ['camiones-detenidos', function Detenidos({ ir }) {
    return (
      <SummaryCard titulo="Camiones Detenidos" icono={CirclePause} fondo="bg-yellow-100" color="text-yellow-600" consulta={useCamionesDetenidos()}
        valor={(d) => numero(d.camiones_detenidos)} detalle={(d) => `${d.tractocamiones} tractocamiones, ${d.remolques} remolques, ${d.dollys} dollys`} abrir={() => ir('camiones-detenidos')} />
    );
  }],
  ['unidades-taller', function Taller({ ir }) {
    return (
      <SummaryCard ejemplo titulo="Unidades en Taller" icono={Wrench} fondo="bg-red-100" color="text-red-500" consulta={useTaller()}
        valor={(d) => numero(d.total)} detalle={(d) => `${d.camiones} camiones, ${d.remolques} remolques, ${d.dollys} dollys`} abrir={() => ir('unidades-taller')} />
    );
  }],
  ['ingreso-generado', function Ingreso({ ir }) {
    return <SummaryCard ejemplo titulo="Ingreso Generado" icono={DollarSign} fondo="bg-blue-100" color="text-blue-500" consulta={useIngresos()} valor={(d) => moneda(d.total)} detalle={() => 'Últimos 12 meses'} abrir={() => ir('ingresos')} />;
  }],
  ['egreso-unidad', function Egreso({ ir }) {
    return <SummaryCard ejemplo titulo="Egreso por Unidad" icono={ReceiptText} fondo="bg-purple-100" color="text-purple-500" consulta={useEgresos()} valor={(d) => moneda(d.promedio_unidad)} detalle={(d) => `Total: ${moneda(d.total)}`} abrir={() => ir('egresos')} />;
  }],
  ['viajes-totales', function Viajes({ ir }) {
    return <SummaryCard ejemplo titulo="Viajes Totales" icono={Map} fondo="bg-indigo-100" color="text-indigo-500" consulta={useViajes()} valor={(d) => numero(d.total)} detalle={() => 'Últimos 12 meses'} abrir={() => ir('viajes')} />;
  }],
  ['mantenimientos-programados', function Mantenimientos({ ir }) {
    return <SummaryCard ejemplo titulo="Mantenimientos Programados" icono={CalendarDays} fondo="bg-teal-100" color="text-teal-600" consulta={useMantenimientos()} valor={(d) => numero(d.total)} abrir={() => ir('mantenimientos')} />;
  }],
  ['parque-vehicular', function Parque({ ir }) {
    return (
      <SummaryCard ejemplo titulo="Parque vehicular y documentación" icono={MapPin} fondo="bg-rose-100" color="text-rose-500" consulta={useParqueVehicular()}
        valor={(d) => numero(d.por_vencer)} detalle={(d) => `documentos por vencer, ${numero(d.unidades)} unidades registradas`} abrir={() => ir('parque-vehicular')} />
    );
  }],
];

function Distribucion() {
  return <Tarjeta titulo="Distribución de Unidades"><Consulta consulta={useDistribucion()}>{(d) => <PieChart datos={d} />}</Consulta></Tarjeta>;
}

function ViajesPorMes() {
  return (
    <Tarjeta titulo="Viajes por Mes">
      <Consulta consulta={useViajesPorMes()}>
        {(d) => <BarChart datos={d} series={[{ campo: 'completados', nombre: 'Completados' }, { campo: 'programados', nombre: 'Programados' }]} />}
      </Consulta>
    </Tarjeta>
  );
}

export function Dashboard({ ir }: { ir: Ir }) {
  const vista = useMiVista();
  const guardar = useGuardarMiVista();
  const unidades = useUnidades();
  const [configurando, setConfigurando] = useState(false);

  return (
    <Consulta consulta={vista}>
      {({ role, widgets, columns }) => {
        const ve = (w: Widget) => widgets.includes(w);
        const tarjetas = TARJETAS.filter(([w]) => ve(w));
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-600">Vista: <span className="font-medium text-gray-800">{role === 'Personalizado' ? 'Personalizada' : role}</span></p>
              <button type="button" className="boton-secundario" onClick={() => { guardar.reset(); setConfigurando(true); }}>
                <Settings2 className="h-4 w-4" aria-hidden /> Configurar
              </button>
            </div>
            {tarjetas.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tarjetas.map(([w, Componente]) => <Componente key={w} ir={ir} />)}</div>
            )}
            {(ve('distribucion-unidades') || ve('viajes-por-mes')) && (
              <div className="grid gap-6 lg:grid-cols-[repeat(auto-fit,minmax(24rem,1fr))]">
                {ve('distribucion-unidades') && <Distribucion />}
                {ve('viajes-por-mes') && <ViajesPorMes />}
              </div>
            )}
            {ve('camiones-viajando-detalle') && <ListadoViajando />}
            {ve('camiones-detenidos-detalle') && <ListadoDetenidos />}
            {ve('listado-unidades') && (
              <Tarjeta titulo="Listado de Unidades"><Consulta consulta={unidades}>{(u) => <UnitTable unidades={u} columnas={columns} />}</Consulta></Tarjeta>
            )}
            {configurando && (
              <Modal titulo="Configurar Dashboard" cerrar={() => setConfigurando(false)}>
                <EditorVista
                  inicial={{ widgets, columns }} guardando={guardar.isPending} error={guardar.error}
                  guardar={(v) => guardar.mutate(v, { onSuccess: () => setConfigurando(false) })}
                  cancelar={() => setConfigurando(false)}
                  restablecer={role === 'Personalizado' ? () => guardar.mutate(null, { onSuccess: () => setConfigurando(false) }) : undefined}
                />
              </Modal>
            )}
          </div>
        );
      }}
    </Consulta>
  );
}
