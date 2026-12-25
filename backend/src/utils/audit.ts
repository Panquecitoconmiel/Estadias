import { AuditLog } from '../models';

export interface RegistroAuditoria {
  id_usuario: number;
  accion: string;
  entidad: string;
  id_entidad: number;
  datos_anteriores: object | null;
  datos_nuevos: object | null;
}

export async function createAuditLog(registro: RegistroAuditoria): Promise<void> {
  await AuditLog.create(registro);
}
