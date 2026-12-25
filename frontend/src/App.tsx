import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Configuracion } from './components/Configuracion';
import { Dashboard } from './components/Dashboard';
import {
  VistaDetenidos, VistaEgresos, VistaIngresos, VistaMantenimientos, VistaParqueVehicular, VistaTaller, VistaViajando, VistaViajes,
} from './components/DetailView';
import { Cargando } from './components/Estado';
import { Login } from './components/Login';
import { Logo } from './components/Logo';
import { MapView } from './components/MapView';
import { MenuLateral, MenuUsuario } from './components/Navegacion';
import { Tarjeta } from './components/Tarjeta';
import { Datos } from './components/UnitTable';
import { useAuth, type Usuario } from './contexts/AuthContext';
import { useRuta } from './hooks/useRuta';
import { esDemo, type VistaId } from './utils/catalogo';

type Detalle = Exclude<VistaId, 'panel' | 'perfil' | 'configuracion'>;

/** Las vistas marcadas como ejemplo esperan las reglas de negocio del asesor industrial (RF-010). */
const DETALLES: Record<Detalle, { titulo: string; Vista: () => ReactNode; ejemplo: boolean }> = {
  ubicacion: { titulo: 'Ubicación de Unidades', Vista: MapView, ejemplo: true },
  'camiones-viajando': { titulo: 'Camiones Viajando', Vista: VistaViajando, ejemplo: false },
  'camiones-detenidos': { titulo: 'Camiones Detenidos', Vista: VistaDetenidos, ejemplo: false },
  'unidades-taller': { titulo: 'Unidades en Taller', Vista: VistaTaller, ejemplo: true },
  ingresos: { titulo: 'Ingreso Generado', Vista: VistaIngresos, ejemplo: true },
  egresos: { titulo: 'Egresos', Vista: VistaEgresos, ejemplo: true },
  viajes: { titulo: 'Viajes Totales', Vista: VistaViajes, ejemplo: true },
  mantenimientos: { titulo: 'Mantenimientos Programados', Vista: VistaMantenimientos, ejemplo: true },
  'parque-vehicular': { titulo: 'Parque Vehicular y Documentación', Vista: VistaParqueVehicular, ejemplo: true },
};

function MiPerfil({ usuario }: { usuario: Usuario }) {
  return (
    <Tarjeta titulo="Datos de la cuenta">
      <Datos filas={[['Nombre', usuario.name], ['Usuario', usuario.username], ['Correo', usuario.email], ['Puesto', usuario.position ?? 'N/A'], ['Perfil', usuario.profile]]} />
    </Tarjeta>
  );
}

export default function App() {
  const { usuario, cargando } = useAuth();
  const [ruta, ir] = useRuta();
  if (cargando) return <Cargando texto="Recuperando tu sesión..." />;
  if (!usuario) return <Login />;

  const vista = ruta === 'configuracion' && usuario.role !== 'admin' ? 'panel' : ruta;
  const detalle = vista === 'panel' || vista === 'perfil' || vista === 'configuracion' ? null : DETALLES[vista];
  const titulo = detalle?.titulo ?? (vista === 'perfil' ? 'Mi Perfil' : 'Configuración');

  return (
    <>
      <MenuLateral usuario={usuario} vista={vista} ir={ir} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl p-4 pt-16 lg:p-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            {vista === 'panel' ? (
              <div>
                <div className="flex items-center gap-3"><Logo className="h-12 w-12 shrink-0" /><h1 className="text-xl font-bold text-gray-800 sm:text-2xl">TRANSPORTES DON TRUCKING</h1></div>
                <p className="mt-1 text-sm text-gray-600">Panel de control de flota{esDemo && ' (datos dummy)'}</p>
              </div>
            ) : (
              <button type="button" className="flex min-h-11 items-center gap-2 text-blue-700 hover:underline" onClick={() => ir('panel')}><ArrowLeft className="h-5 w-5" aria-hidden /> Volver al Panel Principal</button>
            )}
            <MenuUsuario usuario={usuario} ir={ir} />
          </header>
          {vista !== 'panel' && (
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">{titulo}</h1>
              {detalle?.ejemplo && <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700">Datos de ejemplo</span>}
            </div>
          )}
          {vista === 'panel' && <Dashboard ir={ir} />}
          {vista === 'perfil' && <MiPerfil usuario={usuario} />}
          {vista === 'configuracion' && <Configuracion />}
          {detalle && <detalle.Vista />}
        </main>
      </div>
    </>
  );
}
