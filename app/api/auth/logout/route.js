import { NextResponse } from 'next/server';
import { NOMBRE_COOKIE } from '@/lib/sesion';

// POST /api/auth/logout  Borra la cookie de sesión
export async function POST() {
  const respuesta = NextResponse.json({ ok: true });
  respuesta.cookies.delete(NOMBRE_COOKIE);
  return respuesta;
}
