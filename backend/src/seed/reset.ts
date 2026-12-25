/** Crea de nuevo todas las tablas y las llena con datos dummy. Solo acepta bases que terminen en _dummy. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sequelize } from '../config/database';
import { env } from '../config/env';
import { CONTRASENA_DEMO } from './datos';
import { esBaseDummy, sembrar } from './sembrar';

async function main() {
  if (!esBaseDummy()) throw new Error(`"${env.DB_NAME}" no termina en _dummy. Este script borra tablas y no se ejecuta en otra base.`);
  const esquema = readFileSync(join(__dirname, '../../database/schema.sql'), 'utf8').replace(/^\s*--.*$/gm, '');
  const sentencias = esquema.split(';').map((s) => s.trim()).filter(Boolean);
  const tablas = [...esquema.matchAll(/CREATE TABLE (\w+)/g)].map((m) => m[1] as string);
  for (const tabla of tablas.reverse()) await sequelize.query(`DROP TABLE IF EXISTS ${tabla}`);
  for (const sentencia of sentencias) await sequelize.query(sentencia);
  await sembrar({ conservarAcceso: false });
  console.log(`Base ${env.DB_NAME} lista: ${tablas.length} tablas. Usuario: admin, contraseña: ${CONTRASENA_DEMO}`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
