// Levanta un servidor PostgreSQL 17 local, solo para desarrollo.
// En producción se usa Neon, así que este script no se necesita allí.
// Deja esta terminal abierta mientras usas la aplicación.
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';

const carpetaDatos = './.pgdata';

const pg = new EmbeddedPostgres({
  databaseDir: carpetaDatos,
  user: 'postgres',
  password: 'postgres',
  port: 5433,
  persistent: true,
});

const primeraVez = !existsSync(carpetaDatos);

if (primeraVez) {
  await pg.initialise();
}
await pg.start();

if (primeraVez) {
  await pg.createDatabase('galeno');
}

console.log('PostgreSQL local corriendo en el puerto 5433 (base: galeno).');
console.log('Presiona Ctrl + C para detenerlo.');

process.on('SIGINT', async () => {
  await pg.stop();
  process.exit(0);
});
