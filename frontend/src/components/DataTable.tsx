import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useDeferredValue, useMemo, useState, type ReactNode } from 'react';
import { numero } from '../utils/formato';

export interface ColumnaTabla<T> {
  clave: string;
  titulo: string;
  /** Valor para buscar y ordenar. Sin él, la columna no se ordena. */
  valor?: (fila: T) => string | number | null;
  celda?: (fila: T) => ReactNode;
}

interface Props<T> {
  filas: T[];
  columnas: ColumnaTabla<T>[];
  id: (fila: T) => number;
  vacio: string;
  buscador?: string;
  porPagina?: number;
}

const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function DataTable<T>({ filas, columnas, id, vacio, buscador = 'Buscar unidades...', porPagina = 15 }: Props<T>) {
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState({ clave: '', ascendente: true });
  const [pagina, setPagina] = useState(0);
  const texto = normalizar(useDeferredValue(busqueda).trim());

  const visibles = useMemo(() => {
    const filtradas = texto
      ? filas.filter((f) => normalizar(columnas.map((c) => c.valor?.(f) ?? '').join(' ')).includes(texto))
      : [...filas];
    const valor = columnas.find((c) => c.clave === orden.clave)?.valor;
    if (valor) {
      filtradas.sort((a, b) => {
        const [x, y] = [valor(a), valor(b)];
        // Los vacíos van al final en ambos sentidos.
        if (x === null || y === null) return Number(x === null) - Number(y === null);
        const diferencia = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true });
        return orden.ascendente ? diferencia : -diferencia;
      });
    }
    return filtradas;
  }, [filas, columnas, texto, orden]);

  const paginas = Math.max(1, Math.ceil(visibles.length / porPagina));
  const actual = Math.min(pagina, paginas - 1);
  const enPagina = visibles.slice(actual * porPagina, (actual + 1) * porPagina);

  return (
    <div>
      <label className="relative mb-3 block">
        <span className="sr-only">{buscador}</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
        <input
          type="search" value={busqueda} placeholder={buscador}
          onChange={(e) => { setBusqueda(e.target.value); setPagina(0); }}
          className="h-10 w-full rounded-md border border-gray-300 pl-9 pr-3 text-base placeholder:text-gray-500 sm:text-sm"
        />
      </label>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs text-gray-600">
            <tr>
              {columnas.map((c) => {
                const activa = c.clave === orden.clave;
                const Flecha = orden.ascendente ? ChevronUp : ChevronDown;
                return (
                  <th key={c.clave} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold uppercase" aria-sort={activa ? (orden.ascendente ? 'ascending' : 'descending') : undefined}>
                    {c.valor ? (
                      <button type="button" className="inline-flex items-center gap-1 uppercase" onClick={() => setOrden({ clave: c.clave, ascendente: activa ? !orden.ascendente : true })}>
                        {c.titulo} {activa && <Flecha className="h-3 w-3" aria-hidden />}
                      </button>
                    ) : c.titulo}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {enPagina.map((f) => (
              <tr key={id(f)} className="hover:bg-gray-50">
                {columnas.map((c) => <td key={c.clave} className="whitespace-nowrap px-4 py-3">{c.celda ? c.celda(f) : (c.valor?.(f) ?? 'N/A')}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!visibles.length && <p className="py-6 text-center text-sm text-gray-600">{filas.length ? 'Ningún registro coincide con la búsqueda' : vacio}</p>}
      {paginas > 1 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600">
          <span>{numero(actual * porPagina + 1)} a {numero(actual * porPagina + enPagina.length)} de {numero(visibles.length)}</span>
          <div className="flex gap-2">
            <button type="button" className="boton-secundario" disabled={actual === 0} onClick={() => setPagina(actual - 1)}>Anterior</button>
            <button type="button" className="boton-secundario" disabled={actual === paginas - 1} onClick={() => setPagina(actual + 1)}>Siguiente</button>
          </div>
        </div>
      )}
    </div>
  );
}
