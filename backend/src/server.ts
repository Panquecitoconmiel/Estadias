import { app } from './app';
import { sequelize } from './config/database';
import { env } from './config/env';
import { actualizarDatosDummy } from './seed/sembrar';

async function iniciar() {
  await sequelize.authenticate();
  console.log('Conexión a MySQL establecida correctamente');
  await actualizarDatosDummy();
  app.listen(env.PORT, () => console.log(`Servidor corriendo en http://localhost:${env.PORT}`));
}

iniciar().catch((error: unknown) => {
  console.error('No se pudo iniciar el servidor:', error instanceof Error ? error.message : error);
  process.exit(1);
});
