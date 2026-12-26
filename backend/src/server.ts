import { app } from './app';
import { sequelize } from './config/database';
import { env } from './config/env';
import { actualizarDatosDummy, prepararBaseDummy } from './seed/sembrar';

const UNA_HORA = 3_600_000;

async function iniciar() {
  await sequelize.authenticate();
  console.log('Conexión a MySQL establecida correctamente');
  await prepararBaseDummy();
  // Un servidor que no se reinicia también debe pasar los viajes dummy al nuevo día.
  setInterval(() => {
    actualizarDatosDummy().catch((error: unknown) => console.error('No se actualizaron los datos dummy:', error));
  }, UNA_HORA);
  app.listen(env.PORT, () => console.log(`Servidor corriendo en http://localhost:${env.PORT}`));
}

iniciar().catch((error: unknown) => {
  console.error('No se pudo iniciar el servidor:', error instanceof Error ? error.message : error);
  process.exit(1);
});
