import { Pool, types } from 'pg';

// Por defecto, pg convierte DATE a un objeto Date de JavaScript, lo que puede
// cambiar el día por la zona horaria. Lo dejamos como texto 'AAAA-MM-DD'.
types.setTypeParser(1082, (valor) => valor);
// NUMERIC (total) y BIGINT (numero) llegan como texto; los pasamos a número.
types.setTypeParser(1700, (valor) => parseFloat(valor));
types.setTypeParser(20, (valor) => Number(valor));

// Un "pool" reutiliza conexiones abiertas en lugar de abrir una nueva por consulta.
// En desarrollo se guarda en globalThis para no crear un pool nuevo en cada recarga.
const pool =
  globalThis.poolGaleno ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.poolGaleno = pool;
}

// Ejecuta una consulta SQL con parámetros ($1, $2...) y devuelve las filas.
// Los parámetros evitan la inyección SQL: nunca se pegan textos dentro del SQL.
export async function consultar(sql, parametros = []) {
  const resultado = await pool.query(sql, parametros);
  return resultado.rows;
}
