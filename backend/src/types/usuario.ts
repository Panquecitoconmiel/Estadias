export type Rol = 'admin' | 'gerente' | 'usuario';

/** Contenido del JWT (RF-002). */
export interface UsuarioToken {
  id_usuario: number;
  nombre_usuario: string;
  rol: Rol;
  id_empresa: number;
}
