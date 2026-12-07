import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { consultar } from '@/lib/db';
import { requerirUsuario } from '@/lib/auth';
import { validarUsuario } from '@/lib/validaciones';

// GET /api/usuarios  Lista los usuarios (solo administradores)
export async function GET() {
  const { error } = await requerirUsuario('admin');
  if (error) return error;

  // Nunca se devuelve password_hash al navegador
  const usuarios = await consultar(
    `SELECT id, nombre, usuario, rol, activo, creado_en
       FROM usuarios
      ORDER BY activo DESC, nombre`
  );
  return NextResponse.json({ usuarios });
}

// POST /api/usuarios  Crea un usuario nuevo (solo administradores)
export async function POST(request) {
  const { error } = await requerirUsuario('admin');
  if (error) return error;

  const datos = await request.json().catch(() => ({}));
  const nuevo = {
    nombre: String(datos.nombre || '').trim().replace(/\s+/g, ' '),
    usuario: String(datos.usuario || '').trim().toLowerCase(),
    password: String(datos.password || ''),
    rol: datos.rol,
  };

  const errores = validarUsuario(nuevo);
  if (Object.keys(errores).length > 0) {
    return NextResponse.json({ error: 'Revisa los campos marcados.', campos: errores }, { status: 400 });
  }

  // La contraseña se guarda como hash: aunque alguien lea la base, no puede ver la contraseña
  const hash = await bcrypt.hash(nuevo.password, 10);

  try {
    const filas = await consultar(
      `INSERT INTO usuarios (nombre, usuario, password_hash, rol)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nombre, usuario, rol, activo, creado_en`,
      [nuevo.nombre, nuevo.usuario, hash, nuevo.rol]
    );
    return NextResponse.json({ usuario: filas[0] }, { status: 201 });
  } catch (errorBd) {
    if (errorBd.code === '23505') {
      const mensaje = `El usuario "${nuevo.usuario}" ya existe. Elige otro.`;
      return NextResponse.json({ error: mensaje, campos: { usuario: mensaje } }, { status: 409 });
    }
    throw errorBd;
  }
}
