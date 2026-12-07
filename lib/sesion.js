import { SignJWT, jwtVerify } from 'jose';

// Funciones del token de sesión (JWT). Se usan en proxy.js y en el servidor.
export const NOMBRE_COOKIE = 'sesion_galeno';
export const DURACION_SEGUNDOS = 60 * 60 * 8; // 8 horas, un turno de trabajo

function obtenerClave() {
  if (!process.env.JWT_SECRET) {
    throw new Error('Falta la variable de entorno JWT_SECRET');
  }
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

// Crea un token firmado con los datos básicos del usuario.
export async function crearToken(usuario) {
  return new SignJWT({
    id: usuario.id,
    nombre: usuario.nombre,
    rol: usuario.rol,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${DURACION_SEGUNDOS}s`)
    .sign(obtenerClave());
}

// Devuelve los datos del token si la firma es válida y no ha vencido; si no, null.
export async function verificarToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, obtenerClave());
    return payload;
  } catch {
    return null;
  }
}
