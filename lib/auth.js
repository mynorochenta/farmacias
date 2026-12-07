import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { consultar } from './db';
import { NOMBRE_COOKIE, verificarToken } from './sesion';

// Lee la cookie de sesión y devuelve el usuario actual desde la base de datos.
// Se consulta la base para que un usuario desactivado pierda el acceso de inmediato.
export async function obtenerUsuarioActual() {
  const almacen = await cookies();
  const datos = await verificarToken(almacen.get(NOMBRE_COOKIE)?.value);
  if (!datos) return null;

  const filas = await consultar(
    'SELECT id, nombre, usuario, rol FROM usuarios WHERE id = $1 AND activo = TRUE',
    [datos.id]
  );
  return filas[0] || null;
}

// Para las rutas de la API: devuelve { usuario } o { error } con la respuesta lista.
export async function requerirUsuario(rolRequerido) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) {
    return { error: NextResponse.json({ error: 'Tu sesión venció. Inicia sesión de nuevo.' }, { status: 401 }) };
  }
  if (rolRequerido && usuario.rol !== rolRequerido) {
    return { error: NextResponse.json({ error: 'No tienes permiso para esta acción.' }, { status: 403 }) };
  }
  return { usuario };
}
