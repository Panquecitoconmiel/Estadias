# Publicar el portal con su base de datos

El frontend va en Cloudflare. Express y MySQL van en Railway.

## 1. Base de datos y backend en Railway

1. En https://railway.com/new elige **Deploy from GitHub repo** y selecciona este repositorio.
2. En el lienzo del proyecto pulsa **Create**, **Database**, **Add MySQL**.
3. Abre el servicio del repositorio, entra a **Variables**, **Raw Editor** y pega esto con tus valores:

```
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_NAME=${{MySQL.MYSQLDATABASE}}
DB_USER=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
DATOS_DUMMY=true
CORS_ORIGIN=https://tu-direccion.workers.dev
CONTRASENA_INICIAL=elige-una-de-10-caracteres-o-mas
JWT_SECRET=pega-aqui-un-secreto-propio
```

Genera el secreto con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

4. Pulsa **Deploy**. Al arrancar, el backend crea las tablas y los datos dummy si la base está vacía. El registro debe terminar con `Servidor corriendo`.
5. En **Settings**, **Networking**, pulsa **Generate Domain** y copia la dirección.

`CONTRASENA_INICIAL` solo se usa al llenar la base por primera vez.

## 2. Frontend en Cloudflare

```
pnpm publicar https://tu-servicio.up.railway.app
```

El comando revisa que el backend responda, compila el frontend y lo sube con el nombre `portal-gerencial`.

## 3. Ver las tablas

En Railway abre el servicio **MySQL** y su pestaña de datos. Para usar MySQL Workbench, activa **Public Access** en **Settings**, **Networking** del servicio MySQL y conecta con los datos de `MYSQL_PUBLIC_URL`. Railway cobra el tráfico de esa conexión pública; desactívala al terminar.
