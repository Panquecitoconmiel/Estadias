import type { Columna, Vista } from '@backend/schemas/dashboard.schema';
import { useState, type FormEvent } from 'react';
import { GRUPOS_WIDGET, NOMBRE_COLUMNA, NOMBRE_WIDGET } from '../utils/catalogo';
import { MensajeError } from './Estado';

interface Props {
  inicial: Vista;
  guardando: boolean;
  error: Error | null;
  guardar: (vista: Vista) => void;
  cancelar?: () => void;
  restablecer?: () => void;
}

const alternar = <T,>(lista: T[], valor: T) => (lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]);

function Grupo<T extends string>({ titulo, opciones, nombre, elegidas, cambiar }: {
  titulo: string; opciones: T[]; nombre: (o: T) => string; elegidas: T[]; cambiar: (o: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{titulo}</legend>
      <div className="grid sm:grid-cols-2">
        {opciones.map((o) => (
          <label key={o} className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 shrink-0 accent-blue-700" checked={elegidas.includes(o)} onChange={() => cambiar(o)} />
            {nombre(o)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function EditorVista({ inicial, guardando, error, guardar, cancelar, restablecer }: Props) {
  const [widgets, setWidgets] = useState(inicial.widgets);
  const [columns, setColumns] = useState(inicial.columns);
  const incompleta = !widgets.length || !columns.length;
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    guardar({ widgets, columns });
  };
  return (
    <form onSubmit={enviar} className="space-y-4">
      {GRUPOS_WIDGET.map((g) => (
        <Grupo key={g.titulo} titulo={g.titulo} opciones={g.widgets} nombre={(w) => NOMBRE_WIDGET[w]} elegidas={widgets} cambiar={(w) => setWidgets(alternar(widgets, w))} />
      ))}
      <Grupo
        titulo="Columnas del listado de unidades" opciones={Object.keys(NOMBRE_COLUMNA) as Columna[]} nombre={(c) => NOMBRE_COLUMNA[c]}
        elegidas={columns} cambiar={(c) => setColumns(alternar(columns, c))}
      />
      {incompleta && <p className="text-sm text-red-700">Elige al menos un elemento del panel y una columna.</p>}
      {error && <MensajeError error={error} />}
      <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4">
        {restablecer && <button type="button" className="boton mr-auto text-blue-700 hover:underline" disabled={guardando} onClick={restablecer}>Usar la vista de mi perfil</button>}
        {cancelar && <button type="button" className="boton-secundario" onClick={cancelar}>Cancelar</button>}
        <button type="submit" className="boton-primario" disabled={guardando || incompleta}>{guardando ? 'Guardando...' : 'Guardar'}</button>
      </div>
    </form>
  );
}
