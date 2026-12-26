/** Compila el frontend para un backend en línea y lo sube a Cloudflare: pnpm publicar https://direccion-del-backend */
import { spawnSync } from 'node:child_process';

const NOMBRE = process.env.NOMBRE_CLOUDFLARE ?? 'portal-gerencial';

function terminar(mensaje) {
  console.error(`\n${mensaje}`);
  process.exit(1);
}

function ejecutar(comando, variables = {}) {
  // En Windows pnpm y npx son archivos .cmd y solo se ejecutan desde una shell.
  const { status } = spawnSync(comando, { shell: true, stdio: 'inherit', env: { ...process.env, ...variables } });
  if (status !== 0) terminar(`Falló: ${comando}`);
}

const direccion = process.argv.slice(2).find((a) => a !== '--');
if (!direccion || !URL.canParse(direccion)) terminar('Escribe la dirección del backend: pnpm publicar https://tu-servicio.up.railway.app');
const api = `${new URL(direccion).origin}/api`;

console.log(`Revisando ${api} ...`);
const respuesta = await fetch(`${api}/auth/me`, { signal: AbortSignal.timeout(60_000) }).catch(() => null);
// Sin sesión, el backend del portal responde 401 con su propio formato.
const cuerpo = await respuesta?.json().catch(() => null);
if (respuesta?.status !== 401 || cuerpo?.success !== false) terminar(`El backend no responde en ${api}. Revisa que esté encendido en Railway.`);

ejecutar('pnpm --filter gerencial-dashboard build', { VITE_API_URL: api });
ejecutar(`npx wrangler deploy frontend/dist --name ${NOMBRE} --compatibility-date 2026-12-01`);
