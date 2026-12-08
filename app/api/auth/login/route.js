import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { consultar } from '@/lib/db';
import { crearToken, NOMBRE_COOKIE, DURACION_SEGUNDOS } from '@/lib/sesion';

// POST /api/auth/login  { usuario, password }
export async function POST(request) {
  const { usuario, password } = await request.json().catch(() => ({}));

  if (!usuario || !password) {
    return NextResponse.json({ error: 'Ingresa tu usuario y contraseña.' }, { status: 400 });
  }

  let filas;
  try {
    filas = await consultar(
      'SELECT id, nombre, usuario, password_hash, rol, activo FROM usuarios WHERE usuario = $1',
      [String(usuario).trim().toLowerCase()]
    );
  } catch (error) {
    // El detalle queda en los logs del servidor (en Vercel: pestaña Logs)
    console.error('Error de base de datos en el login:', error.message);
    return NextResponse.json(
      { error: 'No se pudo conectar con la base de datos. Intenta más tarde o avisa a soporte.' },
      { status: 500 }
    );
  }
  const encontrado = filas[0];

  // bcrypt compara la contraseña escrita con el hash guardado
  const passwordCorrecta = encontrado && (await bcrypt.compare(password, encontrado.password_hash));

  // Mismo mensaje si no existe el usuario o si la contraseña es incorrecta,
  // para no revelar qué usuarios existen
  if (!passwordCorrecta) {
    return NextResponse.json({ error: 'Usuario o contraseña incorrectos.' }, { status: 401 });
  }

  if (!encontrado.activo) {
    return NextResponse.json(
      { error: 'Tu usuario está desactivado. Consulta con el administrador.' },
      { status: 403 }
    );
  }

  const token = await crearToken(encontrado);
  const respuesta = NextResponse.json({ nombre: encontrado.nombre, rol: encontrado.rol });

  // httpOnly: JavaScript del navegador no puede leer la cookie
  respuesta.cookies.set(NOMBRE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DURACION_SEGUNDOS,
  });

  return respuesta;
}
