import { useState } from 'react';
import { useGuardarVistaPerfil, useVistasPerfil } from '../hooks/useVista';
import { EditorVista } from './EditorVista';
import { Consulta } from './Estado';
import { Tarjeta } from './Tarjeta';

/** Solo para administradores: vista con la que empieza cada perfil. */
export function Configuracion() {
  const perfiles = useVistasPerfil();
  const guardar = useGuardarVistaPerfil();
  const [elegido, setElegido] = useState(1);
  return (
    <Tarjeta titulo="Vistas por perfil">
      <p className="mb-4 text-sm text-gray-600">Define lo que ve cada perfil al entrar. Si un usuario personalizó su panel, conserva su propia vista.</p>
      <Consulta consulta={perfiles}>
        {(lista) => {
          const perfil = lista.find((p) => p.id_perfil === elegido);
          return (
            <>
              <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Perfil">
                {lista.map((p) => (
                  <button key={p.id_perfil} type="button" aria-pressed={p.id_perfil === elegido}
                    className={p.id_perfil === elegido ? 'boton-primario' : 'boton-secundario'}
                    onClick={() => { guardar.reset(); setElegido(p.id_perfil); }}>
                    {p.perfil}
                  </button>
                ))}
              </div>
              {perfil && (
                <EditorVista key={perfil.id_perfil} inicial={perfil} guardando={guardar.isPending} error={guardar.error}
                  guardar={(vista) => guardar.mutate({ idPerfil: perfil.id_perfil, vista })} />
              )}
              {guardar.isSuccess && <p role="status" className="mt-3 text-right text-sm text-green-800">Vista guardada</p>}
            </>
          );
        }}
      </Consulta>
    </Tarjeta>
  );
}
