/** Borra y crea de nuevo todas las tablas con datos dummy. Solo acepta bases dummy. */
import { sequelize } from '../config/database';
import { env } from '../config/env';
import { crearTablas, leerTablas } from './esquema';
import { contrasenaInicial, esBaseDummy, sembrar } from './sembrar';

async function main() {
  if (!esBaseDummy()) throw new Error(`"${env.DB_NAME}" no termina en _dummy ni tiene DATOS_DUMMY=true. Este script borra tablas y no se ejecuta en otra base.`);
  const tablas = leerTablas();
  for (const { nombre } of [...tablas].reverse()) await sequelize.query(`DROP TABLE IF EXISTS ${nombre}`);
  await crearTablas();
  await sembrar({ conservarAcceso: false });
  console.log(`Base ${env.DB_NAME} lista: ${tablas.length} tablas. Usuario: admin, contraseña: ${contrasenaInicial}`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
