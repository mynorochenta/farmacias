import { NextResponse } from 'next/server';
import { NOMBRE_COOKIE, verificarToken } from '@/lib/sesion';

// Middleware de Next.js (desde la versión 16 el archivo se llama proxy.js).
// Se ejecuta ANTES de cada página o API y decide si la petición puede pasar.

const RUTAS_PUBLICAS = ['/login', '/api/auth/login', '/api/auth/logout'];
const RUTAS_SOLO_ADMIN = ['/usuarios', '/api/usuarios'];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const esApi = pathname.startsWith('/api/');
  const sesion = await verificarToken(request.cookies.get(NOMBRE_COOKIE)?.value);

  if (RUTAS_PUBLICAS.includes(pathname)) {
    // Si ya inició sesión, no tiene sentido mostrarle el login otra vez
    if (sesion && pathname === '/login') {
      return NextResponse.redirect(new URL('/facturas', request.url));
    }
    return NextResponse.next();
  }

  if (!sesion) {
    if (esApi) {
      return NextResponse.json({ error: 'Tu sesión venció. Inicia sesión de nuevo.' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const esRutaAdmin = RUTAS_SOLO_ADMIN.some((ruta) => pathname.startsWith(ruta));
  if (esRutaAdmin && sesion.rol !== 'admin') {
    if (esApi) {
      return NextResponse.json({ error: 'No tienes permiso para esta acción.' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/facturas', request.url));
  }

  return NextResponse.next();
}

// Rutas donde se ejecuta: todas menos los archivos internos de Next y estáticos
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico)$).*)'],
};
