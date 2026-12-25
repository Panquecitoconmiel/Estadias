import { useCallback, useEffect, useState } from 'react';
import { MENU, type VistaId } from '../utils/catalogo';

const leer = (): VistaId => {
  const id = window.location.hash.slice(1);
  return id === 'perfil' ? 'perfil' : (MENU.find((m) => m.id === id)?.id ?? 'panel');
};

/** Pantalla actual según el hash de la dirección, para que funcionen Atrás y los enlaces guardados. */
export function useRuta(): [VistaId, (id: VistaId) => void] {
  const [vista, setVista] = useState(leer);
  useEffect(() => {
    const alCambiar = () => {
      setVista(leer());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);
  return [vista, useCallback((id: VistaId) => { window.location.hash = id; }, [])];
}
