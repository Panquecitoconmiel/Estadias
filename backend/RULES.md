# Reglas del backend

Reconstruidas a partir del reporte técnico y las capturas. El documento original lo entregó el asesor industrial; si lo tienes, reemplaza este archivo.

## Stack

Node.js 22, TypeScript en modo estricto, Express 5, Sequelize 6, MySQL 8, ZOD, JWT, bcrypt y pnpm.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/config` | Conexión de Sequelize y variables de entorno validadas con ZOD |
| `src/models` | Modelos de Sequelize |
| `src/schemas` | Esquemas ZOD de cada entidad |
| `src/services` | Lógica de negocio y raw queries |
| `src/controllers` | Reciben la petición, llaman al servicio y responden |
| `src/routes` | Rutas; `index.ts` las registra |
| `src/middlewares` | JWT, validación y errores |
| `src/utils` | Auditoría, JWT, errores y periodos |
| `src/seed` | Generador de datos dummy |
| `database/schema.sql` | Estructura de la base |

## Reglas

1. Todo endpoint, salvo `POST /api/auth/login`, pasa por `authMiddleware`.
2. Toda respuesta tiene la forma `{ success, data }` o `{ success, message }`.
3. Los valores van a las consultas como parámetros con nombre (`:id`), nunca concatenados.
4. Todo cambio en la base se registra en `audit_logs` con `createAuditLog()`.
5. Cada indicador tiene su servicio con `resumen()` (tarjeta) y `detalle()` (vista).
6. Al agregar un endpoint se actualizan `docs/API.md` y `postman/collection.json`.
7. Las credenciales viven solo en `.env`.
8. Los servicios no importan nada de Express: la demo web los ejecuta en el navegador.
