/**
 * Base de datos de la demo: el mismo schema.sql y los mismos datos dummy, en SQLite dentro del navegador.
 * Las funciones de MySQL que SQLite no tiene se registran aquí para no cambiar las consultas del backend.
 */
import esquemaMysql from '../../../backend/database/schema.sql?raw';
import { CONTRASENA_DEMO, generarDatos, type Fila } from '@backend/seed/datos';
import bcrypt from 'bcryptjs';
import initSqlJs, { type Database } from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url&inline';

export type Parametros = Record<string, string | number | null>;

/** Lo que el usuario cambia en la demo se guarda en su navegador. */
const TABLAS_GUARDADAS = ['dashboard_config', 'dashboard_config_perfil'];
const CLAVE = 'portal-gerencial-demo';

const dos = (n: number) => String(n).padStart(2, '0');
const hoy = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const ahora = (d = new Date()) => `${hoy(d)} ${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;

function aSqlite(sql: string): string {
  return sql
    .replace(/^\s*--.*$/gm, '')
    .replace(/INT NOT NULL AUTO_INCREMENT PRIMARY KEY/g, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/ENUM\([^)]*\)/g, 'TEXT')
    .replace(/^\s*(UNIQUE )?KEY \w+ \([^)]*\),?$/gm, '')
    .replace(/^\s*CONSTRAINT .*$/gm, '')
    .replace(/,(\s*\))/g, '$1');
}

function insertar(db: Database, tabla: string, filas: Fila[]): void {
  const columnas = [...new Set(filas.flatMap((f) => Object.keys(f)))];
  const sentencia = db.prepare(`INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`);
  for (const f of filas) sentencia.run(columnas.map((c) => f[c] ?? null));
  sentencia.free();
}

function leer(db: Database, sql: string, parametros: Parametros = {}): Record<string, unknown>[] {
  const sentencia = db.prepare(sql);
  // SQLite solo acepta los parámetros que aparecen en la consulta.
  sentencia.bind(Object.fromEntries(Object.entries(parametros).map(([k, v]) => [`:${k}`, v])));
  const filas: Record<string, unknown>[] = [];
  while (sentencia.step()) filas.push(sentencia.getAsObject());
  sentencia.free();
  return filas;
}

async function crear(): Promise<Database> {
  const binario = Uint8Array.from(atob(wasm.slice(wasm.indexOf(',') + 1)), (c) => c.charCodeAt(0));
  const SQL = await initSqlJs({ wasmBinary: binario.buffer });
  const db = new SQL.Database();
  db.create_function('CURDATE', () => hoy());
  db.create_function('NOW', () => ahora());
  db.create_function('UNIX_TIMESTAMP', (f: string) => new Date(f.length === 10 ? `${f}T00:00:00` : f.replace(' ', 'T')).getTime() / 1000);
  db.run(aSqlite(esquemaMysql));
  const datos = generarDatos(new Date(), await bcrypt.hash(CONTRASENA_DEMO, 8));
  db.run('BEGIN');
  for (const [tabla, filas] of Object.entries(datos)) insertar(db, tabla, filas);
  db.run('COMMIT');
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Record<string, Fila[]>;
    for (const tabla of TABLAS_GUARDADAS) {
      const filas = guardado[tabla];
      if (!filas?.length) continue;
      db.run(`DELETE FROM ${tabla}`);
      insertar(db, tabla, filas);
    }
  } catch { /* sin almacenamiento se usan las vistas predeterminadas */ }
  return db;
}

let conexion: Promise<Database> | undefined;
const conectar = () => (conexion ??= crear());

export async function consultar<T extends object>(sql: string, parametros?: Parametros): Promise<T[]> {
  return leer(await conectar(), sql, parametros) as T[];
}

export async function ejecutar(sql: string, parametros: Parametros = {}): Promise<void> {
  const db = await conectar();
  leer(db, sql, parametros);
  try {
    localStorage.setItem(CLAVE, JSON.stringify(Object.fromEntries(TABLAS_GUARDADAS.map((t) => [t, leer(db, `SELECT * FROM ${t}`)]))));
  } catch { /* los cambios duran lo que la página */ }
}
