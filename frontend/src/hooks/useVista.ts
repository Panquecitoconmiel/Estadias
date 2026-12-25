import type { Vista } from '@backend/schemas/dashboard.schema';
import type { listarVistasPerfil, obtenerVista } from '@backend/services/dashboard.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../utils/api';

type MiVista = Awaited<ReturnType<typeof obtenerVista>>;
type VistasPerfil = Awaited<ReturnType<typeof listarVistasPerfil>>;

const MI_VISTA = ['dashboard', 'me'];
const PERFILES = ['dashboard', 'perfiles'];

export const useMiVista = () => useQuery({ queryKey: MI_VISTA, queryFn: () => api<MiVista>('GET', '/dashboard/me') });

/** Guarda la vista del usuario; con null vuelve a la predeterminada de su perfil. */
export function useGuardarMiVista() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vista: Vista | null) => (vista ? api<MiVista>('PUT', '/dashboard/me', vista) : api<MiVista>('DELETE', '/dashboard/me')),
    onSuccess: (vista) => queryClient.setQueryData(MI_VISTA, vista),
  });
}

export const useVistasPerfil = () => useQuery({ queryKey: PERFILES, queryFn: () => api<VistasPerfil>('GET', '/dashboard/perfiles') });

export function useGuardarVistaPerfil() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ idPerfil, vista }: { idPerfil: number; vista: Vista }) => api('PUT', `/dashboard/perfiles/${idPerfil}`, vista),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
  });
}
