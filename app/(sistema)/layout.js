import { redirect } from 'next/navigation';
import { obtenerUsuarioActual } from '@/lib/auth';
import MarcoSistema from '@/components/MarcoSistema';
import { ProveedorNotificaciones } from '@/components/Notificaciones';

// Estructura común de las pantallas internas: barra lateral + barra superior.
// La carpeta (sistema) va entre paréntesis para que no aparezca en la URL.
export default async function LayoutSistema({ children }) {
  const usuario = await obtenerUsuarioActual();

  // El proxy ya revisó el token; aquí además se confirma que el usuario siga activo
  if (!usuario) {
    redirect('/login');
  }

  return (
    <ProveedorNotificaciones>
      <MarcoSistema usuario={usuario}>{children}</MarcoSistema>
    </ProveedorNotificaciones>
  );
}
