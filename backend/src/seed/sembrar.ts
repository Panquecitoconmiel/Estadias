import bcrypt from 'bcryptjs';
import { QueryTypes, type Transaction } from 'sequelize';
import { sequelize } from '../config/database';
import { env } from '../config/env';
import { CONTRASENA_DEMO, generarDatos, TABLAS_DE_ACCESO, type Fila } from './datos';
import { crearTablas } from './esquema';

export const contrasenaInicial = env.CONTRASENA_INICIAL ?? CONTRASENA_DEMO;
export const esBaseDummy = () => env.DATOS_DUMMY || env.DB_NAME.endsWith('_dummy');

async function insertar(tabla: string, filas: Fila[], transaction: Transaction): Promise<void> {
  const columnas = [...new Set(filas.flatMap((f) => Object.keys(f)))];
  for (let i = 0; i < filas.length; i += 500) {
    const lote = filas.slice(i, i + 500).map((f) => columnas.map((c) => f[c] ?? null));
    await sequelize.query(`INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES ?`, { replacements: [lote], transaction });
  }
}

/** Llena la base con datos dummy. Con conservarAcceso no toca usuarios, perfiles ni vistas guardadas. */
export async function sembrar({ conservarAcceso }: { conservarAcceso: boolean }): Promise<void> {
  if (!esBaseDummy()) throw new Error(`"${env.DB_NAME}" no termina en _dummy ni tiene DATOS_DUMMY=true: no se escriben datos de ejemplo.`);
  const [fila] = await sequelize.query<{ ahora: string }>('SELECT NOW() AS ahora', { type: QueryTypes.SELECT });
  if (!fila) throw new Error('La base de datos no devolvió la fecha actual');
  const datos = generarDatos(new Date(fila.ahora.replace(' ', 'T')), await bcrypt.hash(contrasenaInicial, 10));
  const tablas = Object.keys(datos).filter((t) => !conservarAcceso || !TABLAS_DE_ACCESO.includes(t));
  await sequelize.transaction(async (transaction) => {
    for (const tabla of [...tablas].reverse()) await sequelize.query(`DELETE FROM ${tabla}`, { transaction });
    for (const tabla of tablas) await insertar(tabla, datos[tabla] as Fila[], transaction);
  });
}

/** Deja lista una base dummy: crea las tablas que falten y, si no hay usuarios, la llena. */
export async function prepararBaseDummy(): Promise<void> {
  if (!esBaseDummy()) return;
  await crearTablas();
  const [fila] = await sequelize.query<{ usuarios: number }>('SELECT COUNT(*) AS usuarios FROM main_usuario', { type: QueryTypes.SELECT });
  if (fila?.usuarios) return actualizarDatosDummy();
  console.log('Base vacía: creando los datos dummy...');
  await sembrar({ conservarAcceso: false });
}

/** Los viajes dummy son del día en que se generaron; al cambiar el día se vuelven a generar. */
export async function actualizarDatosDummy(): Promise<void> {
  if (!esBaseDummy()) return;
  const [fila] = await sequelize.query<{ hoy: number }>('SELECT COUNT(*) AS hoy FROM fleet_viaje_config WHERE fecha_viaje = CURDATE()', { type: QueryTypes.SELECT });
  if (fila?.hoy) return;
  console.log('Actualizando los datos dummy a la fecha de hoy...');
  await sembrar({ conservarAcceso: true });
}
