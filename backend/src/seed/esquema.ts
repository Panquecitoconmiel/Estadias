import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sequelize } from '../config/database';

/** Lee database/schema.sql y devuelve cada tabla con su CREATE TABLE, en orden de dependencias. */
export function leerTablas(): Array<{ nombre: string; sql: string }> {
  const esquema = readFileSync(join(__dirname, '../../database/schema.sql'), 'utf8').replace(/^\s*--.*$/gm, '');
  return esquema.split(';').map((s) => s.trim()).filter(Boolean).map((sql) => ({
    nombre: /CREATE TABLE (\w+)/.exec(sql)?.[1] as string, sql,
  }));
}

/** Crea las tablas que falten. No modifica ni borra las que ya existen. */
export async function crearTablas(): Promise<void> {
  for (const { sql } of leerTablas()) await sequelize.query(sql.replace('CREATE TABLE', 'CREATE TABLE IF NOT EXISTS'));
}
