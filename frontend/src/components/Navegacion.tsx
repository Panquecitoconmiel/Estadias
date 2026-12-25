import { ChevronDown, CircleUserRound, LogOut, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuth, type Usuario } from '../contexts/AuthContext';
import { MENU, type VistaId } from '../utils/catalogo';

interface Props { usuario: Usuario; vista: VistaId; ir: (vista: VistaId) => void }

const ROL: Record<Usuario['role'], string> = { admin: 'Administrador', gerente: 'Gerente', usuario: 'Usuario' };

function Cuenta({ usuario }: { usuario: Usuario }) {
  return (
    <span className="flex min-w-0 items-center gap-3 text-left">
      <CircleUserRound className="h-9 w-9 shrink-0 text-blue-800" strokeWidth={1.5} aria-hidden />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{usuario.name}</span>
        <span className="block text-xs text-gray-600">{ROL[usuario.role]}</span>
      </span>
    </span>
  );
}

export function MenuLateral({ usuario, vista, ir }: Props) {
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierto]);
  return (
    <>
      <button type="button" className="boton-secundario fixed left-3 top-3 z-20 w-11 px-0 shadow lg:hidden" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto(true)}>
        <Menu className="h-5 w-5" />
      </button>
      {abierto && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setAbierto(false)} />}
      <nav aria-label="Menú principal" className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-white p-4 shadow lg:visible lg:translate-x-0 ${abierto ? '' : 'invisible -translate-x-full'}`}>
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-gray-200 pb-4">
          <Cuenta usuario={usuario} />
          <button type="button" className="rounded p-2 text-gray-500 lg:hidden" aria-label="Cerrar menú" onClick={() => setAbierto(false)}><X className="h-5 w-5" /></button>
        </div>
        <ul className="space-y-1">
          {MENU.filter((m) => !m.soloAdmin || usuario.role === 'admin').map(({ id, texto, icono: Icono }) => (
            <li key={id}>
              <button type="button" aria-current={id === vista ? 'page' : undefined} onClick={() => { ir(id); setAbierto(false); }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm ${id === vista ? 'bg-blue-800 font-semibold text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
                <Icono className="h-5 w-5 shrink-0" aria-hidden /> {texto}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export function MenuUsuario({ usuario, ir }: Omit<Props, 'vista'>) {
  const { cerrarSesion } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const cerrar = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener('pointerdown', cerrar);
    document.addEventListener('keydown', cerrar);
    return () => {
      document.removeEventListener('pointerdown', cerrar);
      document.removeEventListener('keydown', cerrar);
    };
  }, [abierto]);
  const opcion = 'flex min-h-11 w-full items-center gap-2 px-4 text-left text-sm hover:bg-gray-100';
  const elegir = (vista: VistaId) => { setAbierto(false); ir(vista); };
  return (
    <div ref={caja} className="relative">
      <button type="button" className="flex max-w-60 items-center gap-2 rounded-lg bg-white p-2 pr-3 shadow" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <Cuenta usuario={usuario} /> <ChevronDown className="h-4 w-4 shrink-0 text-gray-500" aria-hidden />
      </button>
      {abierto && (
        <div className="absolute right-0 z-10 mt-2 w-48 rounded-md bg-white py-1 shadow-lg ring-1 ring-gray-200">
          <button type="button" className={opcion} onClick={() => elegir('perfil')}>Mi Perfil</button>
          {usuario.role === 'admin' && <button type="button" className={opcion} onClick={() => elegir('configuracion')}>Configuración</button>}
          <button type="button" className={`${opcion} text-red-700`} onClick={cerrarSesion}><LogOut className="h-4 w-4" aria-hidden /> Cerrar Sesión</button>
        </div>
      )}
    </div>
  );
}
