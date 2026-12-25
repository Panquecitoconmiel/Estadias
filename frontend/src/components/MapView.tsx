import type { ubicaciones } from '@backend/services/flotilla.service';
import type { FeatureCollection } from 'geojson';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import mapaBase from '../assets/mapa-base.json';
import { useUbicaciones } from '../hooks/useFlotilla';
import { esDemo } from '../utils/catalogo';
import { fechaHora, numero } from '../utils/formato';
import { Consulta } from './Estado';
import { Tarjeta } from './Tarjeta';

type Ubicaciones = Awaited<ReturnType<typeof ubicaciones>>;

const CIUDADES: Array<[string, number, number]> = [
  ['Tijuana', 32.51, -116.95], ['Hermosillo', 29.07, -110.95], ['Chihuahua', 28.63, -106.09], ['Monterrey', 25.67, -100.31],
  ['Mazatlán', 23.25, -106.41], ['Guadalajara', 20.67, -103.35], ['Querétaro', 20.59, -100.39], ['Ciudad de México', 19.43, -99.13],
  ['Acapulco', 16.86, -99.88], ['Villahermosa', 17.99, -92.93], ['Mérida', 20.97, -89.62], ['Cancún', 21.16, -86.85],
];

const CAMION = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>';

const VERDE = '#15803d';
const AMBAR = '#b45309';
const icono = (activa: boolean) => L.divIcon({ className: '', iconSize: [26, 26], html: `<div class="marcador" style="width:26px;height:26px;background:${activa ? VERDE : AMBAR}">${CAMION}</div>` });

/** Contenido del recuadro con textContent: los nombres vienen de la base de datos. */
function recuadro(u: Ubicaciones['unidades'][number]): HTMLElement {
  const caja = document.createElement('div');
  const lineas = [u.no_economico, u.estado, `Conductor: ${u.conductor ?? 'N/A'}`, ...(u.destino ? [`Destino: ${u.destino}`] : []), `Reporte: ${fechaHora(u.fecha_reporte)}`];
  lineas.forEach((texto, i) => {
    const linea = document.createElement(i === 0 ? 'strong' : 'div');
    linea.textContent = texto;
    caja.append(linea);
  });
  return caja;
}

function Mapa({ unidades }: { unidades: Ubicaciones['unidades'] }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const marcadores = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const mapa = L.map(contenedor.current as HTMLDivElement, { minZoom: 4, zoomSnap: 0.25, maxZoom: esDemo ? 8 : 18, scrollWheelZoom: false });
    mapa.fitBounds([[14.5, -117.5], [32.8, -86.5]]);
    if (esDemo) {
      // La página publicada no puede cargar imágenes de otros sitios: se dibujan los contornos incluidos.
      L.geoJSON(mapaBase as FeatureCollection, {
        style: (f) => ({ color: '#9ca3af', weight: 1, fillOpacity: 1, fillColor: f?.properties.nombre === 'Mexico' ? '#f5f3e8' : '#e5e7eb' }),
        interactive: false,
        attribution: 'Natural Earth',
      }).addTo(mapa);
      for (const [nombre, lat, lng] of CIUDADES) {
        L.circleMarker([lat, lng], { radius: 2, color: '#4b5563', interactive: false })
          .bindTooltip(nombre, { permanent: true, direction: 'bottom', className: 'ciudad', offset: [0, 10] }).addTo(mapa);
      }
    } else {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(mapa);
    }
    marcadores.current = L.layerGroup().addTo(mapa);
    return () => { mapa.remove(); };
  }, []);

  useEffect(() => {
    const capa = marcadores.current;
    if (!capa) return;
    capa.clearLayers();
    for (const u of unidades) {
      L.marker([u.latitud, u.longitud], { icon: icono(u.estado === 'En viaje'), title: u.no_economico, alt: `${u.no_economico}, ${u.estado}` }).bindPopup(recuadro(u)).addTo(capa);
    }
  }, [unidades]);

  return <div ref={contenedor} className="relative z-0 h-[28rem] rounded-md" aria-label="Mapa de unidades" role="region" />;
}

export function MapView() {
  return (
    <Consulta consulta={useUbicaciones()}>
      {(d) => (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {([['Unidades Activas', numero(d.activas), 'text-green-700'], ['Unidades Detenidas', numero(d.detenidas), 'text-yellow-700'],
              ['Distancia Total', `${numero(d.distancia_total_km)} km`, 'text-blue-600'], ['Tiempo Promedio', `${numero(d.tiempo_promedio_horas)} horas`, 'text-purple-600']] as const).map(([titulo, valor, color]) => (
                <section key={titulo} className="tarjeta"><h2 className="font-semibold">{titulo}</h2><p className={`mt-1 text-xl font-bold ${color}`}>{valor}</p></section>
            ))}
          </div>
          <Tarjeta titulo="Ubicación de Unidades en Tiempo Real">
            <p className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
              Tractocamiones con reporte de ubicación:
              {[['En viaje', VERDE], ['Detenido', AMBAR]].map(([texto, color]) => (
                <span key={texto} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: color }} aria-hidden /> {texto}</span>
              ))}
            </p>
            <Mapa unidades={d.unidades} />
          </Tarjeta>
        </div>
      )}
    </Consulta>
  );
}
