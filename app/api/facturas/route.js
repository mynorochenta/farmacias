import { NextResponse } from 'next/server';
import { consultar } from '@/lib/db';
import { requerirUsuario } from '@/lib/auth';
import { validarFactura } from '@/lib/validaciones';
import { COLUMNAS_FACTURA, prepararFactura, respuestaSiEsDuplicada } from '@/lib/facturas';

// GET /api/facturas?buscar=texto  Lista las facturas, con búsqueda opcional
export async function GET(request) {
  const { error } = await requerirUsuario();
  if (error) return error;

  const buscar = (request.nextUrl.searchParams.get('buscar') || '').trim();

  // ILIKE busca sin distinguir mayúsculas; los % permiten coincidencias parciales.
  // unaccent quita las tildes para que "lopez" encuentre "López".
  const facturas = await consultar(
    `SELECT ${COLUMNAS_FACTURA}
       FROM facturas f
       LEFT JOIN usuarios u ON u.id = f.creado_por
      WHERE $1 = ''
         OR f.numero::text ILIKE '%' || $1 || '%'
         OR (f.serie || '-' || f.numero) ILIKE '%' || $1 || '%'
         OR f.nit_cliente ILIKE '%' || $1 || '%'
         OR unaccent(f.nombre_cliente) ILIKE '%' || unaccent($1) || '%'
      ORDER BY f.fecha DESC, f.id DESC
      LIMIT 500`,
    [buscar]
  );

  return NextResponse.json({ facturas });
}

// POST /api/facturas  Registra una factura nueva
export async function POST(request) {
  const { usuario, error } = await requerirUsuario();
  if (error) return error;

  const datos = await request.json().catch(() => ({}));
  const errores = validarFactura(datos);
  if (Object.keys(errores).length > 0) {
    return NextResponse.json({ error: 'Revisa los campos marcados.', campos: errores }, { status: 400 });
  }

  const factura = prepararFactura(datos);

  try {
    const filas = await consultar(
      `INSERT INTO facturas (serie, numero, fecha, nit_cliente, nombre_cliente, total, creado_por)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [factura.serie, factura.numero, factura.fecha, factura.nit_cliente, factura.nombre_cliente, factura.total, usuario.id]
    );
    return NextResponse.json({ factura: { id: filas[0].id, ...factura } }, { status: 201 });
  } catch (errorBd) {
    const duplicada = respuestaSiEsDuplicada(errorBd, factura);
    if (duplicada) return duplicada;
    throw errorBd;
  }
}
