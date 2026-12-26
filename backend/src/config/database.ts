import { QueryTypes, Sequelize } from 'sequelize';
import { env } from './env';

export type Parametros = Record<string, string | number | null>;

// Railway cifra su red privada con WireGuard, así que ahí MySQL no necesita además TLS.
const esRedSegura = ['localhost', '127.0.0.1', '::1'].includes(env.DB_HOST) || env.DB_HOST.endsWith('.railway.internal');

export const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: 'mysql',
  // Hora del centro de México: CURDATE() debe cambiar de día con la operación, no con UTC.
  timezone: '-06:00',
  dialectOptions: {
    dateStrings: true,
    typeCast: true,
    decimalNumbers: true,
    // Por internet la conexión debe ir cifrada; en una red segura basta la llave pública de MySQL 8.
    ...(env.DB_SSL ? { ssl: { rejectUnauthorized: true } } : { allowPublicKeyRetrieval: esRedSegura }),
  },
  // Un MySQL en la nube puede estar dormido: la primera conexión lo despierta y se reintenta.
  retry: { max: 7, match: [/SequelizeConnection/, /SequelizeHostNotFound/, /SequelizeHostNotReachable/], backoffBase: 500, backoffExponent: 1.8 },
  logging: env.DB_LOGGING ? (sql) => console.log(`[SQL] ${sql}`) : false,
});

/** Ejecuta un SELECT con parámetros con nombre (:parametro). */
export async function consultar<T extends object>(sql: string, parametros: Parametros = {}): Promise<T[]> {
  return sequelize.query<T>(sql, { replacements: parametros, type: QueryTypes.SELECT });
}

/** Ejecuta un INSERT, UPDATE o DELETE con parámetros con nombre. */
export async function ejecutar(sql: string, parametros: Parametros = {}): Promise<void> {
  await sequelize.query(sql, { replacements: parametros });
}
