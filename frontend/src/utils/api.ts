import { obtenerToken } from './auth';
import { ErrorApi } from './errorApi';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000/api';

export type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

/** Llama al backend con el JWT de la sesión y devuelve el campo data de la respuesta. */
export async function api<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T> {
  const token = obtenerToken();
  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi(0, 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.');
  }
  const json = (await respuesta.json().catch(() => null)) as { success: boolean; data: T; message?: string } | null;
  if (!respuesta.ok || !json?.success) throw new ErrorApi(respuesta.status, json?.message ?? 'El servidor respondió con un error.');
  return json.data;
}
