import type { login } from '@backend/services/auth.service';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../utils/api';
import { alVencerSesion, guardarToken, obtenerToken } from '../utils/auth';
import { ErrorApi } from '../utils/errorApi';

type RespuestaLogin = Awaited<ReturnType<typeof login>>;
export type Usuario = Omit<RespuestaLogin, 'token'>;

interface Autenticacion {
  usuario: Usuario | null;
  /** Mensaje para la pantalla de inicio de sesión, por ejemplo cuando la sesión venció. */
  aviso: string | null;
  cargando: boolean;
  iniciarSesion: (username: string, password: string) => Promise<void>;
  cerrarSesion: () => void;
}

const Contexto = createContext<Autenticacion | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cargando, setCargando] = useState(() => obtenerToken() !== null);

  const salir = useCallback((mensaje: string | null) => {
    guardarToken(null);
    setUsuario(null);
    setAviso(mensaje);
    queryClient.clear();
  }, [queryClient]);

  // Al recargar la página se recupera la sesión con el token guardado.
  useEffect(() => {
    if (!obtenerToken()) return;
    api<Usuario>('GET', '/auth/me')
      .then(setUsuario)
      .catch((error: unknown) => {
        if (error instanceof ErrorApi && error.status === 401) salir('Tu sesión venció. Inicia sesión de nuevo.');
        else setAviso(error instanceof Error ? error.message : 'No se pudo recuperar la sesión.');
      })
      .finally(() => setCargando(false));
  }, [salir]);

  useEffect(() => alVencerSesion(() => salir('Tu sesión venció. Inicia sesión de nuevo.')), [salir]);

  const iniciarSesion = useCallback(async (username: string, password: string) => {
    const { token, ...datos } = await api<RespuestaLogin>('POST', '/auth/login', { username, password });
    guardarToken(token);
    setAviso(null);
    setUsuario(datos);
  }, []);

  const valor = useMemo(
    () => ({ usuario, aviso, cargando, iniciarSesion, cerrarSesion: () => salir(null) }),
    [usuario, aviso, cargando, iniciarSesion, salir],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth(): Autenticacion {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return valor;
}
