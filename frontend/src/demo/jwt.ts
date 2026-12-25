import type { UsuarioToken } from '@backend/types/usuario';

/** La demo no tiene servidor que firme: el token solo identifica al usuario de prueba en este navegador. */
export const firmarToken = (usuario: UsuarioToken): string => `demo.${btoa(JSON.stringify(usuario))}`;
export const verificarToken = (token: string): UsuarioToken => JSON.parse(atob(token.replace('demo.', ''))) as UsuarioToken;
