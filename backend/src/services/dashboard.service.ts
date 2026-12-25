import { consultar, ejecutar } from '../config/database';
import { COLUMNAS, GRAFICAS, LISTADOS, TARJETAS, type Columna, type Vista, type Widget } from '../schemas/dashboard.schema';
import { createAuditLog } from '../utils/audit';
import { ErrorHttp } from '../utils/errores';

interface FilaConfig { columnas_visibles: unknown; graficas_visibles: unknown; layout_dashboard: unknown }

const COLUMNAS_CONFIG = 'c.columnas_visibles, c.graficas_visibles, c.layout_dashboard';
const esGrafica = (w: Widget) => (GRAFICAS as readonly string[]).includes(w);

/** Descarta lo que ya no exista en el catálogo para que una configuración vieja no rompa el panel. */
function leerLista<T extends string>(valor: unknown, catalogo: readonly T[]): T[] {
  const lista: unknown = typeof valor === 'string' ? JSON.parse(valor) : valor;
  return Array.isArray(lista) ? catalogo.filter((c) => lista.includes(c)) : [];
}

const aVista = (fila: FilaConfig): Vista => ({
  widgets: [...leerLista(fila.layout_dashboard, [...TARJETAS, ...LISTADOS]), ...leerLista(fila.graficas_visibles, GRAFICAS)],
  columns: leerLista(fila.columnas_visibles, COLUMNAS),
});

const aParametros = (vista: Vista) => ({
  columnas: JSON.stringify(vista.columns satisfies Columna[]),
  graficas: JSON.stringify(vista.widgets.filter(esGrafica)),
  layout: JSON.stringify(vista.widgets.filter((w) => !esGrafica(w))),
});

async function buscarVistaUsuario(id: number): Promise<Vista | null> {
  const [fila] = await consultar<FilaConfig>(`SELECT ${COLUMNAS_CONFIG} FROM dashboard_config c WHERE c.id_usuario = :id AND c.activo = 1`, { id });
  return fila ? aVista(fila) : null;
}

/** Vista personalizada del usuario o, si no tiene, la predeterminada de su perfil. */
export async function obtenerVista(idUsuario: number) {
  const propia = await buscarVistaUsuario(idUsuario);
  if (propia) return { role: 'Personalizado', ...propia };
  const [fila] = await consultar<FilaConfig & { perfil: string }>(`
    SELECT p.perfil, ${COLUMNAS_CONFIG}
    FROM main_usuario u
    INNER JOIN main_perfil p ON p.id_perfil = u.id_perfil
    INNER JOIN dashboard_config_perfil c ON c.id_perfil = p.id_perfil
    WHERE u.id_usuario = :idUsuario`, { idUsuario });
  if (!fila) throw new ErrorHttp(404, 'El perfil del usuario no tiene una vista configurada');
  return { role: fila.perfil, ...aVista(fila) };
}

export async function guardarVista(idUsuario: number, vista: Vista) {
  const anterior = await buscarVistaUsuario(idUsuario);
  // La fila puede existir con activo = 0 si antes se restableció la vista.
  const [existente] = await consultar<{ id_config: number }>('SELECT id_config FROM dashboard_config WHERE id_usuario = :idUsuario', { idUsuario });
  const parametros = { idUsuario, ...aParametros(vista) };
  await ejecutar(existente
    ? `UPDATE dashboard_config SET columnas_visibles = :columnas, graficas_visibles = :graficas, layout_dashboard = :layout,
         updated_at = NOW(), activo = 1 WHERE id_usuario = :idUsuario`
    : `INSERT INTO dashboard_config (id_usuario, columnas_visibles, graficas_visibles, layout_dashboard)
         VALUES (:idUsuario, :columnas, :graficas, :layout)`, parametros);
  await createAuditLog({
    id_usuario: idUsuario, accion: anterior ? 'UPDATE' : 'CREATE', entidad: 'dashboard_config', id_entidad: idUsuario,
    datos_anteriores: anterior, datos_nuevos: vista,
  });
  return obtenerVista(idUsuario);
}

/** Desactiva la personalización; el usuario vuelve a la vista de su perfil. */
export async function restablecerVista(idUsuario: number) {
  const anterior = await buscarVistaUsuario(idUsuario);
  if (anterior) {
    await ejecutar('UPDATE dashboard_config SET activo = 0, updated_at = NOW() WHERE id_usuario = :idUsuario', { idUsuario });
    await createAuditLog({
      id_usuario: idUsuario, accion: 'DELETE', entidad: 'dashboard_config', id_entidad: idUsuario, datos_anteriores: anterior, datos_nuevos: null,
    });
  }
  return obtenerVista(idUsuario);
}

export async function listarVistasPerfil() {
  const filas = await consultar<FilaConfig & { id_perfil: number; perfil: string }>(`
    SELECT p.id_perfil, p.perfil, ${COLUMNAS_CONFIG}
    FROM main_perfil p INNER JOIN dashboard_config_perfil c ON c.id_perfil = p.id_perfil
    ORDER BY p.id_perfil`);
  return filas.map((f) => ({ id_perfil: f.id_perfil, perfil: f.perfil, ...aVista(f) }));
}

export async function guardarVistaPerfil(idPerfil: number, vista: Vista, idUsuario: number) {
  const anterior = (await listarVistasPerfil()).find((p) => p.id_perfil === idPerfil);
  if (!anterior) throw new ErrorHttp(404, 'El perfil no existe');
  await ejecutar(`
    UPDATE dashboard_config_perfil SET columnas_visibles = :columnas, graficas_visibles = :graficas, layout_dashboard = :layout, updated_at = NOW()
    WHERE id_perfil = :idPerfil`, { idPerfil, ...aParametros(vista) });
  await createAuditLog({
    id_usuario: idUsuario, accion: 'UPDATE', entidad: 'dashboard_config_perfil', id_entidad: idPerfil,
    datos_anteriores: { widgets: anterior.widgets, columns: anterior.columns }, datos_nuevos: vista,
  });
  return { ...anterior, ...vista };
}
