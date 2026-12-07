import { NextResponse } from 'next/server';
import { normalizarNit } from './validaciones';

// Columnas que devuelve la API para cada factura
export const COLUMNAS_FACTURA = `
  f.id, f.serie, f.numero, f.fecha, f.nit_cliente, f.nombre_cliente, f.total,
  u.nombre AS registrada_por
`;

// Limpia los datos que llegan del formulario antes de guardarlos
export function prepararFactura(datos) {
  return {
    serie: String(datos.serie).trim().toUpperCase(),
    numero: Number(datos.numero),
    fecha: String(datos.fecha).trim(),
    nit_cliente: normalizarNit(datos.nit_cliente),
    nombre_cliente: String(datos.nombre_cliente).trim().replace(/\s+/g, ' '),
    total: Number(datos.total),
  };
}

// PostgreSQL responde con el código 23505 cuando se viola una restricción UNIQUE.
// Aquí significa que ya existe una factura con esa serie y ese número.
export function respuestaSiEsDuplicada(error, factura) {
  if (error.code === '23505') {
    const mensaje = `Ya existe una factura con la serie ${factura.serie} y el número ${factura.numero}.`;
    return NextResponse.json({ error: mensaje, campos: { numero: mensaje } }, { status: 409 });
  }
  return null;
}
