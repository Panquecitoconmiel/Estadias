const CLAVE = 'portal-gerencial-token';
const EVENTO = 'portal-gerencial:sesion-vencida';

// El almacenamiento puede estar bloqueado por el navegador; entonces la sesión dura lo que la página.
let enMemoria: string | null = null;

export function obtenerToken(): string | null {
  try {
    return localStorage.getItem(CLAVE) ?? enMemoria;
  } catch {
    return enMemoria;
  }
}

export function guardarToken(token: string | null): void {
  enMemoria = token;
  try {
    if (token) localStorage.setItem(CLAVE, token);
    else localStorage.removeItem(CLAVE);
  } catch { /* se queda en memoria */ }
}

export const avisarSesionVencida = () => window.dispatchEvent(new Event(EVENTO));

export function alVencerSesion(accion: () => void): () => void {
  window.addEventListener(EVENTO, accion);
  return () => window.removeEventListener(EVENTO, accion);
}
