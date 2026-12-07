// Crea las tablas (db/schema.sql) y carga los datos iniciales:
// un administrador, un cajero y algunas facturas de ejemplo.
// Uso: npm run seed
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import pg from 'pg';
import bcrypt from 'bcryptjs';

dotenv.config({ path: '.env.local' });

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL. Revisa el archivo .env.local');
  process.exit(1);
}

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
await cliente.connect();

try {
  const esquema = readFileSync('db/schema.sql', 'utf8');
  await cliente.query(esquema);
  console.log('Tablas creadas.');

  const usuarios = [
    { nombre: 'Ana Lucía Morales', usuario: 'admin', password: 'Admin2026!', rol: 'admin' },
    { nombre: 'Carlos Pérez', usuario: 'cajero', password: 'Cajero2026!', rol: 'cajero' },
  ];

  for (const u of usuarios) {
    const hash = await bcrypt.hash(u.password, 10);
    await cliente.query(
      'INSERT INTO usuarios (nombre, usuario, password_hash, rol) VALUES ($1, $2, $3, $4)',
      [u.nombre, u.usuario, hash, u.rol]
    );
  }
  console.log('Usuarios creados: admin y cajero.');

  // Los NIT de ejemplo tienen dígito verificador válido
  const facturas = [
    ['A', 1001, '2026-12-01', 'CF', 'Consumidor Final', 85.5],
    ['A', 1002, '2026-12-01', '1234567-9', 'María José López', 1250],
    ['A', 1003, '2026-12-02', '576937-K', 'Distribuidora El Roble, S.A.', 3480.75],
    ['A', 1004, '2026-12-03', 'CF', 'Consumidor Final', 42],
    ['B', 2001, '2026-12-04', '9876543-4', 'Hospital San Rafael', 12890.4],
    ['B', 2002, '2026-12-05', '1234567-9', 'María José López', 315.25],
  ];

  for (const f of facturas) {
    await cliente.query(
      `INSERT INTO facturas (serie, numero, fecha, nit_cliente, nombre_cliente, total, creado_por)
       VALUES ($1, $2, $3, $4, $5, $6, 2)`,
      f
    );
  }
  console.log('Facturas de ejemplo creadas.');
} catch (error) {
  console.error('Error al cargar los datos:', error.message);
  process.exitCode = 1;
} finally {
  await cliente.end();
}
