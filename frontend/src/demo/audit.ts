import type { RegistroAuditoria } from '@backend/utils/audit';
import { ejecutar } from './database';

export async function createAuditLog(r: RegistroAuditoria): Promise<void> {
  const json = (v: object | null) => (v ? JSON.stringify(v) : null);
  await ejecutar(
    `INSERT INTO audit_logs (id_usuario, accion, entidad, id_entidad, datos_anteriores, datos_nuevos)
     VALUES (:id_usuario, :accion, :entidad, :id_entidad, :datos_anteriores, :datos_nuevos)`,
    { ...r, datos_anteriores: json(r.datos_anteriores), datos_nuevos: json(r.datos_nuevos) },
  );
}
