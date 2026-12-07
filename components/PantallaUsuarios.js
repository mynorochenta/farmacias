'use client';

import { useEffect, useState } from 'react';
import { llamarApi } from '@/lib/api';
import { validarUsuario } from '@/lib/validaciones';
import { useNotificar } from './Notificaciones';
import Modal from './Modal';
import { IconoMas, IconoUsuarios } from './Iconos';

const NOMBRES_ROL = { admin: 'Administrador', cajero: 'Cajero' };
const USUARIO_VACIO = { nombre: '', usuario: '', password: '', rol: 'cajero' };

function formatearFechaCreacion(valor) {
  return new Date(valor).toLocaleDateString('es-GT', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function PantallaUsuarios({ idUsuarioActual }) {
  const notificar = useNotificar();

  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [datos, setDatos] = useState(USUARIO_VACIO);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Usuario al que se le va a cambiar el estado (abre la confirmación)
  const [porCambiar, setPorCambiar] = useState(null);
  const [cambiando, setCambiando] = useState(false);

  async function cargarUsuarios() {
    setCargando(true);
    setErrorCarga('');
    try {
      const respuesta = await llamarApi('/api/usuarios');
      setUsuarios(respuesta.usuarios);
    } catch (error) {
      setErrorCarga(error.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarUsuarios();
  }, []);

  function abrirFormulario() {
    setDatos(USUARIO_VACIO);
    setErrores({});
    setErrorGeneral('');
    setFormularioAbierto(true);
  }

  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos((anteriores) => ({ ...anteriores, [name]: value }));
    if (errores[name]) setErrores((anteriores) => ({ ...anteriores, [name]: undefined }));
  }

  async function crearUsuario(evento) {
    evento.preventDefault();
    setErrorGeneral('');

    const datosLimpios = { ...datos, usuario: datos.usuario.trim().toLowerCase() };
    const erroresEncontrados = validarUsuario(datosLimpios);
    if (Object.keys(erroresEncontrados).length > 0) {
      setErrores(erroresEncontrados);
      return;
    }

    setGuardando(true);
    try {
      const respuesta = await llamarApi('/api/usuarios', { method: 'POST', body: datosLimpios });
      setFormularioAbierto(false);
      notificar(`Usuario ${respuesta.usuario.usuario} creado.`);
      cargarUsuarios();
    } catch (error) {
      setErrores(error.campos || {});
      setErrorGeneral(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarCambioEstado() {
    setCambiando(true);
    try {
      const activo = !porCambiar.activo;
      await llamarApi(`/api/usuarios/${porCambiar.id}`, { method: 'PATCH', body: { activo } });
      notificar(`Usuario ${porCambiar.usuario} ${activo ? 'activado' : 'desactivado'}.`);
      setPorCambiar(null);
      cargarUsuarios();
    } catch (error) {
      notificar(error.message, 'error');
    } finally {
      setCambiando(false);
    }
  }

  function propsCampo(nombre) {
    return {
      id: nombre,
      name: nombre,
      value: datos[nombre],
      onChange: cambiar,
      'aria-invalid': errores[nombre] ? 'true' : undefined,
    };
  }

  function mensajeError(nombre) {
    return errores[nombre] ? <span className="campo-error">{errores[nombre]}</span> : null;
  }

  const activos = usuarios.filter((u) => u.activo).length;

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <h1>Usuarios</h1>
          <p>Administra quién puede entrar al sistema y con qué rol.</p>
        </div>
        <button type="button" className="boton boton-primario" onClick={abrirFormulario}>
          <IconoMas />
          Nuevo usuario
        </button>
      </div>

      <section className="panel">
        <div className="panel-barra">
          <strong>Personal con acceso</strong>
          {!cargando && !errorCarga && (
            <span className="panel-resumen">
              {activos} activos de {usuarios.length}
            </span>
          )}
        </div>

        {errorCarga ? (
          <div className="vacio">
            <h2>No se pudieron cargar los usuarios</h2>
            <p>{errorCarga}</p>
            <button type="button" className="boton boton-secundario" onClick={cargarUsuarios}>
              Reintentar
            </button>
          </div>
        ) : !cargando && usuarios.length === 0 ? (
          <div className="vacio">
            <IconoUsuarios />
            <h2>No hay usuarios registrados</h2>
          </div>
        ) : (
          <div className="contenedor-tabla">
          <table className="tabla tabla-responsiva">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Creado</th>
                <th className="acciones-col">
                  <span className="solo-lectores">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cargando
                ? [1, 2, 3].map((fila) => (
                    <tr key={fila} aria-hidden="true">
                      {[160, 80, 90, 60, 80, 90].map((ancho, i) => (
                        <td key={i}>
                          <span className="esqueleto" style={{ width: ancho }} />
                        </td>
                      ))}
                    </tr>
                  ))
                : usuarios.map((u) => (
                    <tr key={u.id}>
                      <td data-etiqueta="Nombre" className="documento">
                        {u.nombre}
                        {u.id === idUsuarioActual && <span className="texto-suave"> (tú)</span>}
                      </td>
                      <td data-etiqueta="Usuario">{u.usuario}</td>
                      <td data-etiqueta="Rol">
                        <span className={`etiqueta etiqueta-${u.rol}`}>{NOMBRES_ROL[u.rol]}</span>
                      </td>
                      <td data-etiqueta="Estado">
                        <span className={`etiqueta ${u.activo ? 'etiqueta-activo' : 'etiqueta-inactivo'}`}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td data-etiqueta="Creado">{formatearFechaCreacion(u.creado_en)}</td>
                      <td className="acciones-col">
                        {u.id !== idUsuarioActual && (
                          <button
                            type="button"
                            className={`boton boton-tabla ${u.activo ? 'peligro' : ''}`}
                            onClick={() => setPorCambiar(u)}
                          >
                            {u.activo ? 'Desactivar' : 'Activar'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
          </div>
        )}
      </section>

      <Modal abierto={formularioAbierto} titulo="Nuevo usuario" onCerrar={() => setFormularioAbierto(false)}>
        <form onSubmit={crearUsuario} noValidate>
          <div className="modal-cuerpo">
            {errorGeneral && (
              <div className="aviso-error" role="alert">
                {errorGeneral}
              </div>
            )}
            <div className="cuadricula-formulario">
              <div className="campo completo">
                <label htmlFor="nombre">Nombre completo</label>
                <input {...propsCampo('nombre')} autoFocus maxLength={100} />
                {mensajeError('nombre')}
              </div>
              <div className="campo">
                <label htmlFor="usuario">Usuario</label>
                <input {...propsCampo('usuario')} autoComplete="off" maxLength={50} placeholder="jgarcia" />
                {mensajeError('usuario')}
              </div>
              <div className="campo">
                <label htmlFor="rol">Rol</label>
                <select {...propsCampo('rol')}>
                  <option value="cajero">Cajero</option>
                  <option value="admin">Administrador</option>
                </select>
                {mensajeError('rol')}
              </div>
              <div className="campo completo">
                <label htmlFor="password">Contraseña inicial</label>
                <input {...propsCampo('password')} type="password" autoComplete="new-password" />
                {mensajeError('password') || <span className="campo-ayuda">Mínimo 8 caracteres. Entrégala al empleado en persona.</span>}
              </div>
            </div>
          </div>
          <div className="modal-pie">
            <button type="button" className="boton boton-secundario" onClick={() => setFormularioAbierto(false)} disabled={guardando}>
              Cancelar
            </button>
            <button type="submit" className="boton boton-primario" disabled={guardando}>
              {guardando ? 'Creando…' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={porCambiar !== null}
        titulo={porCambiar?.activo ? 'Desactivar usuario' : 'Activar usuario'}
        onCerrar={() => setPorCambiar(null)}
        pequeno
      >
        {porCambiar && (
          <>
            <div className="modal-cuerpo">
              <p>
                {porCambiar.activo
                  ? `${porCambiar.nombre} ya no podrá iniciar sesión. Sus facturas registradas se conservan.`
                  : `${porCambiar.nombre} podrá volver a iniciar sesión con su usuario y contraseña.`}
              </p>
            </div>
            <div className="modal-pie">
              <button type="button" className="boton boton-secundario" onClick={() => setPorCambiar(null)} disabled={cambiando}>
                Cancelar
              </button>
              <button
                type="button"
                className={`boton ${porCambiar.activo ? 'boton-peligro' : 'boton-primario'}`}
                onClick={confirmarCambioEstado}
                disabled={cambiando}
              >
                {porCambiar.activo ? 'Desactivar usuario' : 'Activar usuario'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
