import { redirect } from 'next/navigation';
import { obtenerUsuarioActual } from '@/lib/auth';
import PantallaUsuarios from '@/components/PantallaUsuarios';

export const metadata = { title: 'Usuarios | Farmacias Galeno' };

export default async function PaginaUsuarios() {
  const usuario = await obtenerUsuarioActual();

  // Segunda revisión del rol (la primera la hace proxy.js)
  if (usuario?.rol !== 'admin') {
    redirect('/facturas');
  }

  return <PantallaUsuarios idUsuarioActual={usuario.id} />;
}
