'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { SimboloGaleno, IconoFactura, IconoUsuarios, IconoSalir, IconoMenu } from './Iconos';

const NOMBRES_ROL = { admin: 'Administrador', cajero: 'Cajero' };

function obtenerIniciales(nombre) {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');
}

export default function MarcoSistema({ usuario, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [saliendo, setSaliendo] = useState(false);

  // En celular, el menú se cierra al cambiar de pantalla
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  const enlaces = [{ href: '/facturas', texto: 'Facturas', Icono: IconoFactura }];
  if (usuario.rol === 'admin') {
    enlaces.push({ href: '/usuarios', texto: 'Usuarios', Icono: IconoUsuarios });
  }

  const paginaActual = enlaces.find((enlace) => pathname.startsWith(enlace.href));

  async function cerrarSesion() {
    setSaliendo(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <div className={`sistema ${menuAbierto ? 'menu-abierto' : ''}`}>
      <aside className="lateral" id="menu-lateral">
        <div className="lateral-marca">
          <Link href="/facturas" className="marca">
            <SimboloGaleno />
            <div>
              <span className="marca-nombre">Farmacias Galeno</span>
              <span className="marca-detalle">Facturación</span>
            </div>
          </Link>
        </div>

        <nav className="lateral-menu" aria-label="Menú principal">
          <span className="lateral-seccion">Menú</span>
          {enlaces.map(({ href, texto, Icono }) => (
            <Link
              key={href}
              href={href}
              className={`lateral-enlace ${pathname.startsWith(href) ? 'activo' : ''}`}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
            >
              <Icono />
              {texto}
            </Link>
          ))}
        </nav>

        <div className="lateral-pie">Versión 1.0</div>
      </aside>

      <div className="fondo-oscuro" onClick={() => setMenuAbierto(false)} />

      <div className="principal">
        <header className="superior">
          <button
            type="button"
            className="boton-menu"
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            aria-controls="menu-lateral"
          >
            <IconoMenu />
          </button>

          <span className="superior-titulo">{paginaActual?.texto}</span>

          <div className="usuario-actual">
            <div className="usuario-iniciales" aria-hidden="true">
              {obtenerIniciales(usuario.nombre)}
            </div>
            <div className="usuario-datos">
              <span className="usuario-nombre">{usuario.nombre}</span>
              <span className="usuario-rol">{NOMBRES_ROL[usuario.rol]}</span>
            </div>
            <span className="separador-vertical" />
            <button
              type="button"
              className="boton boton-secundario boton-salir"
              onClick={cerrarSesion}
              disabled={saliendo}
              aria-label="Cerrar sesión"
            >
              <IconoSalir />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </header>

        <main className="contenido">{children}</main>
      </div>
    </div>
  );
}
