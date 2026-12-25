import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const ruta = (r: string) => fileURLToPath(new URL(r, import.meta.url));

/**
 * La demo web no tiene servidor. Se compila con los mismos servicios y consultas SQL del backend,
 * pero cambia lo que solo existe en Node: la conexión a MySQL, la firma del JWT y la capa HTTP.
 */
function modoDemo(): Plugin {
  const reemplazos = new Map([
    [ruta('./src/utils/api.ts'), ruta('./src/demo/api.ts')],
    [ruta('../backend/src/config/database.ts'), ruta('./src/demo/database.ts')],
    [ruta('../backend/src/utils/jwt.ts'), ruta('./src/demo/jwt.ts')],
    [ruta('../backend/src/utils/audit.ts'), ruta('./src/demo/audit.ts')],
  ]);
  return {
    name: 'modo-demo',
    enforce: 'pre',
    async resolveId(fuente, importador, opciones) {
      const resuelto = await this.resolve(fuente, importador, { ...opciones, skipSelf: true });
      return resuelto && (reemplazos.get(resuelto.id) ?? null);
    },
    transformIndexHtml: (html) => html.replace('</title>', `</title>
    <meta name="claude:search" content="Portal gerencial de reportes para una flotilla de transporte, con datos dummy. Permite iniciar sesión con usuarios de prueba, consultar ocho indicadores con sus gráficas y listados, ver las unidades en un mapa y configurar el panel por perfil. Tablero de flota, dashboard logístico." />`),
  };
}

export default defineConfig(({ mode }) => ({
  resolve: { alias: { '@backend': ruta('../backend/src') } },
  plugins: [react(), ...(mode === 'demo' ? [modoDemo(), viteSingleFile()] : [])],
  build: { outDir: mode === 'demo' ? 'dist-demo' : 'dist', chunkSizeWarningLimit: 4000 },
}));
