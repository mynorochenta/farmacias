import { NextResponse } from 'next/server';
import { consultar } from '@/lib/db';
import { requerirUsuario } from '@/lib/auth';
import { validarFactura } from '@/lib/validaciones';
import { prepararFactura, respuestaSiEsDuplicada } from '@/lib/facturas';

const NO_ENCONTRADA = { error: 'La factura no existe o ya fue eliminada.' };

// Convierte el id de la URL a número; devuelve null si no es un entero válido
function leerId(texto) {
  const id = Number(texto);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// PUT /api/facturas/:id  Actualiza una factura
export async function PUT(request, { params }) {
  const { error } = await requerirUsuario();
  if (error) return error;

  const id = leerId((await params).id);
  if (!id) return NextResponse.json(NO_ENCONTRADA, { status: 404 });

  const datos = await request.json().catch(() => ({}));
  const errores = validarFactura(datos);
  if (Object.keys(errores).length > 0) {
    return NextResponse.json({ error: 'Revisa los campos marcados.', campos: errores }, { status: 400 });
  }

  const factura = prepararFactura(datos);

  try {
    const filas = await consultar(
      `UPDATE facturas
          SET serie = $1, numero = $2, fecha = $3, nit_cliente = $4,
              nombre_cliente = $5, total = $6, actualizado_en = NOW()
        WHERE id = $7
        RETURNING id`,
      [factura.serie, factura.numero, factura.fecha, factura.nit_cliente, factura.nombre_cliente, factura.total, id]
    );

    if (filas.length === 0) {
      return NextResponse.json(NO_ENCONTRADA, { status: 404 });
    }
    return NextResponse.json({ factura: { id, ...factura } });
  } catch (errorBd) {
    const duplicada = respuestaSiEsDuplicada(errorBd, factura);
    if (duplicada) return duplicada;
    throw errorBd;
  }
}

// DELETE /api/facturas/:id  Elimina una factura
export async function DELETE(request, { params }) {
  const { error } = await requerirUsuario();
  if (error) return error;

  const id = leerId((await params).id);
  if (!id) return NextResponse.json(NO_ENCONTRADA, { status: 404 });

  const filas = await consultar('DELETE FROM facturas WHERE id = $1 RETURNING id', [id]);

  if (filas.length === 0) {
    return NextResponse.json(NO_ENCONTRADA, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
