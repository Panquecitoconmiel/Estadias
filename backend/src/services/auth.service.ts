import bcrypt from 'bcryptjs';
import { consultar } from '../config/database';
import type { Credenciales } from '../schemas/auth.schema';
import type { Rol } from '../types/usuario';
import { ErrorHttp } from '../utils/errores';
import { firmarToken } from '../utils/jwt';

interface FilaUsuario {
  id_usuario: number;
  usuario: string;
  contrasena: string;
  nombre_completo: string;
  correo_electronico: string;
  puesto: string | null;
  perfil: string;
  tipo: string;
  id_empresa: number;
}

const ROLES: Record<string, Rol> = { Administrador: 'admin', Gerente: 'gerente' };

const SELECT_USUARIO = `
  SELECT u.id_usuario, u.usuario, u.contrasena, u.nombre_completo, u.correo_electronico, u.puesto,
         p.perfil, p.tipo, ue.id_empresa
  FROM main_usuario u
  INNER JOIN main_perfil p ON p.id_perfil = u.id_perfil
  INNER JOIN main_usuario_empresa ue ON ue.id_usuario = u.id_usuario
  WHERE u.activo = 1`;

const aPerfil = (u: FilaUsuario) => ({
  id: String(u.id_usuario),
  username: u.usuario,
  name: u.nombre_completo,
  email: u.correo_electronico,
  position: u.puesto,
  role: ROLES[u.tipo] ?? 'usuario',
  profile: u.perfil,
});

export async function login({ username, password }: Credenciales) {
  const [usuario] = await consultar<FilaUsuario>(`${SELECT_USUARIO} AND u.usuario = :username`, { username });
  // Mismo mensaje en ambos casos para no revelar qué usuarios existen.
  if (!usuario || !(await bcrypt.compare(password, usuario.contrasena))) {
    throw new ErrorHttp(401, 'Usuario o contraseña incorrectos');
  }
  const perfil = aPerfil(usuario);
  const token = firmarToken({
    id_usuario: usuario.id_usuario, nombre_usuario: usuario.usuario, rol: perfil.role, id_empresa: usuario.id_empresa,
  });
  return { ...perfil, token };
}

export async function obtenerPerfil(idUsuario: number) {
  const [usuario] = await consultar<FilaUsuario>(`${SELECT_USUARIO} AND u.id_usuario = :idUsuario`, { idUsuario });
  if (!usuario) throw new ErrorHttp(401, 'La cuenta ya no está activa');
  return aPerfil(usuario);
}
