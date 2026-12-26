# Portal gerencial de reportes

Sistema web de reportes gerenciales para analizar los ingresos y la operación de unidades de transporte. Proyecto de estadía desarrollado para IOMPAR EXPRESS CARGO.

**Todos los datos son dummy.** No hay nombres, placas, usuarios ni contraseñas de la empresa.

| Carpeta | Tecnologías |
| --- | --- |
| `backend/` | Node.js 22, TypeScript, Express 5, Sequelize 6, MySQL 8, JWT, bcrypt, ZOD |
| `frontend/` | React 18, TypeScript, TanStack Query, Tailwind CSS, Recharts, Leaflet, Vite |

## Cómo ejecutarlo

Necesitas Node.js 22, pnpm y MySQL 8. Si tienes Docker, `docker compose up -d` levanta MySQL con la configuración de ejemplo. Si no, crea en MySQL Workbench una base `iompar_dummy` y un usuario con permisos sobre ella.

1. Instala las dependencias: `pnpm install`
2. Copia `backend/.env.example` como `backend/.env` y `frontend/.env.example` como `frontend/.env`. Cambia `JWT_SECRET` y los datos de tu MySQL.
3. Crea las tablas y los datos dummy: `pnpm db:reset`
4. Inicia los dos proyectos: `pnpm dev`
5. Abre http://localhost:5173

| Usuario | Perfil |
| --- | --- |
| `admin` | Administrador |
| `g.administrativo` | Gerente administrativo |
| `g.trafico` | Gerente de tráfico |
| `g.mantenimiento` | Gerente de mantenimiento |
| `usuario` | Usuario |

La contraseña de todos es `Demo2026!`. Son cuentas de prueba: no uses estos datos en producción.

`pnpm db:reset` borra y vuelve a crear las tablas. Por seguridad solo funciona si el nombre de la base termina en `_dummy` o si `DATOS_DUMMY=true`. Si la base está vacía, el backend crea las tablas y los datos al iniciar. Los viajes corresponden al día en que se generan los datos; al iniciar el backend otro día se actualizan solos.

## Publicarlo en internet

[docs/PUBLICAR.md](docs/PUBLICAR.md) explica cómo subir MySQL y Express a Railway y el frontend a Cloudflare.

## Pruebas

Con el backend encendido, `pnpm test:api` ejecuta la colección de Postman (`backend/postman/collection.json`). También puedes importarla en Postman y correrla completa. `pnpm typecheck` revisa los tipos.

## Demo web

`pnpm build:demo` genera `frontend/dist-demo/index.html`, una sola página que funciona sin servidor. Usa los mismos servicios, consultas SQL y datos dummy del backend, pero la base corre en SQLite dentro del navegador. No incluye Express, MySQL ni la firma real del JWT, y las vistas configuradas se guardan solo en ese navegador.

## Base de datos

`backend/database/schema.sql` indica en cada tabla su origen:

- **REAL**: `main_perfil`, `main_usuario`, `main_personal`, `fleet_economicos`, `fleet_viaje_config`, `tra_rutas`, `mtto_ordenes_servicio` y `dashboard_config`, con las columnas que se ven en la documentación.
- **REAL, del diagrama**: 13 tablas de taller, combustible, proveedores, almacén, liquidaciones y otras, leídas del diagrama de MySQL Workbench. Tienen datos dummy, pero el portal aún no las consulta.
- **SUPUESTO**: existe en la empresa o se menciona, pero no se ven sus columnas.
- **AUXILIAR**: tablas nuevas (`rep_*` y `dashboard_config_perfil`) para los indicadores que el asesor industrial aún no define.

Diferencias con la versión documentada:

- `main_usuario.contrasena` pasó de `VARCHAR(8)` a `VARCHAR(60)` para guardar hashes de bcrypt.
- El detalle de camiones viajando toma un registro por unidad, así coincide con el conteo aunque una unidad tenga dos registros el mismo día.
- Camiones detenidos conserva la regla documentada (unidades activas sin viaje hoy) y muestra cuántas son tractocamiones, remolques y dollys.
- Se agregaron los perfiles de gerente administrativo, de tráfico y de mantenimiento.

## Pendiente de definir con el asesor industrial

Los indicadores marcados como "Dato de ejemplo" necesitan las tablas y reglas de negocio reales. Para conectarlos basta cambiar las consultas del servicio correspondiente en `backend/src/services`.
