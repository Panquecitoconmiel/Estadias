import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { UsuarioToken } from '../types/usuario';

export function firmarToken(usuario: UsuarioToken): string {
  return jwt.sign({ ...usuario }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'], algorithm: 'HS256' });
}

export function verificarToken(token: string): UsuarioToken {
  const { id_usuario, nombre_usuario, rol, id_empresa } = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as UsuarioToken;
  return { id_usuario, nombre_usuario, rol, id_empresa };
}
