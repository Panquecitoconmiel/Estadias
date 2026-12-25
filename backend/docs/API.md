# API del portal gerencial

URL base: `http://localhost:3000/api`

Todas las rutas, salvo el login, requieren el encabezado `Authorization: Bearer <token>`. Una respuesta correcta es `{ "success": true, "data": ... }` y un error es `{ "success": false, "message": "..." }`.

| Código | Significado |
| --- | --- |
| 400 | Datos no válidos |
| 401 | Falta el token, es inválido o expiró; o credenciales incorrectas |
| 403 | El rol no tiene permiso |
| 404 | No existe el recurso |
| 500 | Error interno |

## Autenticación

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/auth/login` | Recibe `{ username, password }` y devuelve los datos del usuario y su `token` |
| GET | `/auth/me` | Usuario de la sesión |

El JWT contiene `id_usuario`, `nombre_usuario`, `rol` (`admin`, `gerente` o `usuario`) e `id_empresa`.

## Flotilla

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/flotilla/camiones-viajando` | Unidades con viaje en `fleet_viaje_config` con `fecha_viaje = CURDATE()` |
| GET | `/flotilla/camiones-viajando/detalle` | Unidad, operador, ruta y llegada estimada |
| GET | `/flotilla/camiones-viajando/graficas` | Distribución por ruta y tiempo estimado de llegada |
| GET | `/flotilla/camiones-detenidos` | Unidades activas sin viaje hoy, con desglose por tipo |
| GET | `/flotilla/camiones-detenidos/detalle` | Listado de esas unidades |
| GET | `/flotilla/camiones-detenidos/graficas` | Razones de detención y tiempo de inactividad de los tractocamiones |
| GET | `/flotilla/unidades` | Todas las unidades con estado y conductor |
| GET | `/flotilla/unidades/:id` | Una unidad con su último viaje, orden de taller y documentos |
| GET | `/flotilla/distribucion` | Unidades por tipo |
| GET | `/flotilla/ubicaciones` | Última posición reportada |

## Indicadores con datos de ejemplo

Cada ruta devuelve el resumen de la tarjeta; con `/detalle` devuelve las gráficas y los listados.

| Ruta | Indicador |
| --- | --- |
| `/taller` | Unidades en taller |
| `/ingresos` | Ingreso generado en los últimos doce meses |
| `/egresos` | Egreso por unidad y total de los últimos doce meses |
| `/viajes` | Viajes totales de los últimos doce meses (también `/viajes/por-mes`) |
| `/mantenimientos` | Mantenimientos programados |
| `/parque-vehicular` | Unidades registradas y documentos que vencen en 30 días |

## Vistas del dashboard

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/dashboard/me` | Vista del usuario; si no la personalizó, la de su perfil |
| PUT | `/dashboard/me` | Guarda `{ widgets: [...], columns: [...] }` |
| DELETE | `/dashboard/me` | Vuelve a la vista del perfil |
| GET | `/dashboard/perfiles` | Vistas de todos los perfiles (solo `admin`) |
| PUT | `/dashboard/perfiles/:id` | Cambia la vista de un perfil (solo `admin`) |

Los valores permitidos de `widgets` y `columns` están en `src/schemas/dashboard.schema.ts`. La vista decide qué se muestra en el panel; no restringe el acceso a los datos.
