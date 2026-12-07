'use client';

import { useCallback, useEffect, useState } from 'react';
import { llamarApi } from '@/lib/api';
import { formatearFecha, formatearQuetzales } from '@/lib/formato';
import { useNotificar } from './Notificaciones';
import Modal from './Modal';
import FormularioFactura from './FormularioFactura';
import { IconoBuscar, IconoMas, IconoEditar, IconoEliminar, IconoFactura } from './Iconos';

export default function PantallaFacturas() {
  const notificar = useNotificar();

  const [facturas, setFacturas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [busqueda, setBusqueda] = useState('');

  // Modal del formulario: null = cerrado, 'nueva' = crear, objeto = editar
  const [formulario, setFormulario] = useState(null);
  // Factura que se quiere eliminar (abre el modal de confirmación)
  const [porEliminar, setPorEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarFacturas = useCallback(async (texto) => {
    setCargando(true);
    setErrorCarga('');
    try {
      const datos = await llamarApi(`/api/facturas?buscar=${encodeURIComponent(texto)}`);
      setFacturas(datos.facturas);
    } catch (error) {
      setErrorCarga(error.message);
    } finally {
      setCargando(false);
    }
  }, []);

  // Busca 300 ms después de que el usuario deja de escribir
  useEffect(() => {
    const espera = setTimeout(() => cargarFacturas(busqueda), 300);
    return () => clearTimeout(espera);
  }, [busqueda, cargarFacturas]);

  function alGuardar(factura) {
    const editando = formulario !== 'nueva';
    setFormulario(null);
    notificar(`Factura ${factura.serie}-${factura.numero} ${editando ? 'actualizada' : 'registrada'}.`);
    cargarFacturas(busqueda);
  }

  async function confirmarEliminacion() {
    setEliminando(true);
    try {
      await llamarApi(`/api/facturas/${porEliminar.id}`, { method: 'DELETE' });
      notificar(`Factura ${porEliminar.serie}-${porEliminar.numero} eliminada.`);
      setPorEliminar(null);
      cargarFacturas(busqueda);
    } catch (error) {
      notificar(error.message, 'error');
    } finally {
      setEliminando(false);
    }
  }

  const sumaTotal = facturas.reduce((suma, f) => suma + f.total, 0);
  const hayBusqueda = busqueda.trim() !== '';

  return (
    <>
      <div className="encabezado-pagina">
        <div>
          <h1>Facturas</h1>
          <p>Registra, consulta y corrige las facturas emitidas.</p>
        </div>
        <button type="button" className="boton boton-primario" onClick={() => setFormulario('nueva')}>
          <IconoMas />
          Nueva factura
        </button>
      </div>

      <section className="panel">
        <div className="panel-barra">
          <div className="buscador">
            <IconoBuscar />
            <label htmlFor="buscar" className="solo-lectores">
              Buscar facturas
            </label>
            <input
              id="buscar"
              type="search"
              placeholder="Buscar por número, NIT o cliente"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          {!cargando && !errorCarga && (
            <span className="panel-resumen">
              {facturas.length} {facturas.length === 1 ? 'factura' : 'facturas'}
            </span>
          )}
        </div>

        {errorCarga ? (
          <div className="vacio">
            <h2>No se pudieron cargar las facturas</h2>
            <p>{errorCarga}</p>
            <button type="button" className="boton boton-secundario" onClick={() => cargarFacturas(busqueda)}>
              Reintentar
            </button>
          </div>
        ) : !cargando && facturas.length === 0 ? (
          <div className="vacio">
            <IconoFactura />
            {hayBusqueda ? (
              <>
                <h2>Sin resultados</h2>
                <p>No hay facturas que coincidan con “{busqueda}”.</p>
                <button type="button" className="boton boton-secundario" onClick={() => setBusqueda('')}>
                  Limpiar búsqueda
                </button>
              </>
            ) : (
              <>
                <h2>Aún no hay facturas registradas</h2>
                <p>Cuando registres una factura, aparecerá en esta tabla.</p>
                <button type="button" className="boton boton-primario" onClick={() => setFormulario('nueva')}>
                  <IconoMas />
                  Nueva factura
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="contenedor-tabla">
          <table className="tabla tabla-responsiva">
            <thead>
              <tr>
                <th>Serie</th>
                <th>Número</th>
                <th>Fecha</th>
                <th>NIT</th>
                <th>Cliente</th>
                <th className="numero-col">Total</th>
                <th className="acciones-col">
                  <span className="solo-lectores">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cargando
                ? [1, 2, 3, 4, 5].map((fila) => (
                    <tr key={fila} aria-hidden="true">
                      {[40, 60, 80, 80, 180, 80, 120].map((ancho, i) => (
                        <td key={i}>
                          <span className="esqueleto" style={{ width: ancho }} />
                        </td>
                      ))}
                    </tr>
                  ))
                : facturas.map((f) => (
                    <tr key={f.id}>
                      <td data-etiqueta="Serie" className="documento">{f.serie}</td>
                      <td data-etiqueta="Número" className="documento">{f.numero}</td>
                      <td data-etiqueta="Fecha" className="sin-salto">{formatearFecha(f.fecha)}</td>
                      <td data-etiqueta="NIT" className="sin-salto">
                        {f.nit_cliente === 'CF' ? <span className="nit-cf">CF</span> : f.nit_cliente}
                      </td>
                      <td data-etiqueta="Cliente">{f.nombre_cliente}</td>
                      <td data-etiqueta="Total" className="numero-col documento">
                        {formatearQuetzales(f.total)}
                      </td>
                      <td className="acciones-col">
                        <button
                          type="button"
                          className="boton boton-tabla boton-icono"
                          onClick={() => setFormulario(f)}
                          aria-label={`Editar factura ${f.serie}-${f.numero}`}
                        >
                          <IconoEditar />
                          <span className="texto-accion">Editar</span>
                        </button>
                        <button
                          type="button"
                          className="boton boton-tabla boton-icono peligro"
                          onClick={() => setPorEliminar(f)}
                          aria-label={`Eliminar factura ${f.serie}-${f.numero}`}
                        >
                          <IconoEliminar />
                          <span className="texto-accion">Eliminar</span>
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
            {!cargando && facturas.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5}>{hayBusqueda ? 'Total de los resultados' : 'Total facturado'}</td>
                  <td className="numero-col">{formatearQuetzales(sumaTotal)}</td>
                  <td className="ocultar-movil" />
                </tr>
              </tfoot>
            )}
          </table>
          </div>
        )}
      </section>

      <Modal
        abierto={formulario !== null}
        titulo={formulario === 'nueva' ? 'Nueva factura' : 'Editar factura'}
        onCerrar={() => setFormulario(null)}
      >
        <FormularioFactura
          // key reinicia el formulario cada vez que se abre con otra factura
          key={formulario === 'nueva' ? 'nueva' : formulario?.id}
          factura={formulario === 'nueva' ? null : formulario}
          onGuardada={alGuardar}
          onCancelar={() => setFormulario(null)}
        />
      </Modal>

      <Modal abierto={porEliminar !== null} titulo="Eliminar factura" onCerrar={() => setPorEliminar(null)} pequeno>
        {porEliminar && (
          <>
            <div className="modal-cuerpo">
              <p>Esta acción no se puede deshacer. Se eliminará la siguiente factura:</p>
              <dl className="confirmacion-resumen">
                <dt>Documento</dt>
                <dd>
                  {porEliminar.serie}-{porEliminar.numero}
                </dd>
                <dt>Cliente</dt>
                <dd>{porEliminar.nombre_cliente}</dd>
                <dt>Total</dt>
                <dd>{formatearQuetzales(porEliminar.total)}</dd>
              </dl>
            </div>
            <div className="modal-pie">
              <button type="button" className="boton boton-secundario" onClick={() => setPorEliminar(null)} disabled={eliminando}>
                Cancelar
              </button>
              <button type="button" className="boton boton-peligro" onClick={confirmarEliminacion} disabled={eliminando}>
                {eliminando ? 'Eliminando…' : 'Eliminar factura'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
