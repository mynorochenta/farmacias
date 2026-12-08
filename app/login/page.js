'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SimboloGaleno } from '@/components/Iconos';

export default function PaginaLogin() {
  const router = useRouter();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function iniciarSesion(evento) {
    evento.preventDefault();
    setError('');

    if (!usuario.trim() || !password) {
      setError('Ingresa tu usuario y contraseña.');
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password }),
      });
      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        setError(datos.error || 'El servidor tuvo un error. Intenta de nuevo en unos minutos.');
        setEnviando(false);
        return;
      }

      // La cookie de sesión ya quedó guardada; entramos al sistema
      router.replace('/facturas');
      router.refresh();
    } catch {
      setError('No hay conexión con el servidor. Intenta de nuevo.');
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <section className="login-lateral">
        <div className="marca">
          <SimboloGaleno />
          <div>
            <span className="marca-nombre">Farmacias Galeno</span>
            <span className="marca-detalle">Sistema de facturación</span>
          </div>
        </div>

        <div className="login-lema">
          <h2>Registro y control de facturas de todas las sucursales.</h2>
          <p>Acceso solo para personal autorizado. Si no tienes usuario, solicítalo al administrador del sistema.</p>
        </div>

        <p className="login-pie">Farmacias Galeno, Guatemala</p>
      </section>

      <section className="login-contenido">
        <form className="login-formulario" onSubmit={iniciarSesion} noValidate>
          <div className="marca login-marca-movil">
            <SimboloGaleno />
            <div>
              <span className="marca-nombre">Farmacias Galeno</span>
              <span className="marca-detalle">Sistema de facturación</span>
            </div>
          </div>

          <div>
            <h1>Iniciar sesión</h1>
            <p className="subtitulo">Ingresa con el usuario que te asignaron.</p>
          </div>

          {error && (
            <div className="aviso-error" role="alert">
              {error}
            </div>
          )}

          <div className="campo">
            <label htmlFor="usuario">Usuario</label>
            <input
              id="usuario"
              autoComplete="username"
              autoFocus
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="boton boton-primario boton-ancho" disabled={enviando}>
            {enviando ? 'Verificando…' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </main>
  );
}
