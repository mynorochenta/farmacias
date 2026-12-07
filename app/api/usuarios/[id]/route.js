import { NextResponse } from 'next/server';
import { consultar } from '@/lib/db';
import { requerirUsuario } from '@/lib/auth';

// PATCH /api/usuarios/:id  { activo: true | false }  Activa o desactiva un usuario
export async function PATCH(request, { params }) {
  const { usuario: actual, error } = await requerirUsuario('admin');
  if (error) return error;

  const id = Number((await params).id);
  const { activo } = await request.json().catch(() => ({}));

  if (typeof activo !== 'boolean') {
    return NextResponse.json({ error: 'Indica si el usuario queda activo o inactivo.' }, { status: 400 });
  }

  // Evita que el administrador se quede sin acceso por accidente
  if (id === actual.id) {
    return NextResponse.json({ error: 'No puedes desactivar tu propio usuario.' }, { status: 400 });
  }

  const filas = Number.isInteger(id)
    ? await consultar(
        `UPDATE usuarios SET activo = $1 WHERE id = $2
         RETURNING id, nombre, usuario, rol, activo, creado_en`,
        [activo, id]
      )
    : [];

  if (filas.length === 0) {
    return NextResponse.json({ error: 'El usuario no existe.' }, { status: 404 });
  }
  return NextResponse.json({ usuario: filas[0] });
}
