'use client';

import { useState } from 'react';
import { llamarApi } from '@/lib/api';
import { validarFactura } from '@/lib/validaciones';
import { fechaDeHoy } from '@/lib/formato';

// Formulario para registrar o editar una factura.
// Si recibe "factura", está editando; si no, está creando una nueva.
export default function FormularioFactura({ factura, onGuardada, onCancelar }) {
  const editando = Boolean(factura);

  const [datos, setDatos] = useState({
    serie: factura?.serie ?? '',
    numero: factura?.numero ?? '',
    fecha: factura?.fecha ?? fechaDeHoy(),
    nit_cliente: factura?.nit_cliente ?? '',
    nombre_cliente: factura?.nombre_cliente ?? '',
    total: factura?.total ?? '',
  });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [guardando, setGuardando] = useState(false);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setDatos((anteriores) => ({ ...anteriores, [name]: value }));
    // Al corregir un campo, quitamos su mensaje de error
    if (errores[name]) setErrores((anteriores) => ({ ...anteriores, [name]: undefined }));
  }

  // Si el NIT es CF y no hay nombre, se llena "Consumidor Final" automáticamente
  function alSalirDelNit() {
    if (datos.nit_cliente.trim().toUpperCase() === 'CF') {
      setDatos((anteriores) => ({
        ...anteriores,
        nit_cliente: 'CF',
        nombre_cliente: anteriores.nombre_cliente || 'Consumidor Final',
      }));
    }
  }

  async function guardar(evento) {
    evento.preventDefault();
    setErrorGeneral('');

    // 1. Validación en el navegador para avisar rápido
    const erroresEncontrados = validarFactura(datos);
    if (Object.keys(erroresEncontrados).length > 0) {
      setErrores(erroresEncontrados);
      return;
    }

    // 2. Envío a la API; el servidor valida otra vez antes de guardar
    setGuardando(true);
    try {
      const url = editando ? `/api/facturas/${factura.id}` : '/api/facturas';
      const respuesta = await llamarApi(url, {
        method: editando ? 'PUT' : 'POST',
        body: datos,
      });
      onGuardada(respuesta.factura);
    } catch (error) {
      setErrores(error.campos || {});
      setErrorGeneral(error.message);
      setGuardando(false);
    }
  }

  function propsCampo(nombre) {
    return {
      id: nombre,
      name: nombre,
      value: datos[nombre],
      onChange: cambiar,
      'aria-invalid': errores[nombre] ? 'true' : undefined,
      'aria-describedby': errores[nombre] ? `${nombre}-error` : undefined,
    };
  }

  function mensajeError(nombre) {
    return errores[nombre] ? (
      <span className="campo-error" id={`${nombre}-error`}>
        {errores[nombre]}
      </span>
    ) : null;
  }

  return (
    <form onSubmit={guardar} noValidate>
      <div className="modal-cuerpo">
        {errorGeneral && (
          <div className="aviso-error" role="alert">
            {errorGeneral}
          </div>
        )}

        <div className="cuadricula-formulario">
          <div className="campo">
            <label htmlFor="serie">Serie</label>
            <input {...propsCampo('serie')} maxLength={10} autoFocus placeholder="A" style={{ textTransform: 'uppercase' }} />
            {mensajeError('serie')}
          </div>

          <div className="campo">
            <label htmlFor="numero">Número</label>
            <input {...propsCampo('numero')} inputMode="numeric" placeholder="1005" />
            {mensajeError('numero')}
          </div>

          <div className="campo">
            <label htmlFor="fecha">Fecha</label>
            <input {...propsCampo('fecha')} type="date" />
            {mensajeError('fecha')}
          </div>

          <div className="campo">
            <label htmlFor="total">Total (Q)</label>
            <input {...propsCampo('total')} inputMode="decimal" placeholder="0.00" />
            {mensajeError('total')}
          </div>

          <div className="campo completo">
            <label htmlFor="nit_cliente">NIT del cliente</label>
            <input {...propsCampo('nit_cliente')} onBlur={alSalirDelNit} placeholder="1234567-9" />
            {mensajeError('nit_cliente') || <span className="campo-ayuda">Escribe CF si es Consumidor Final.</span>}
          </div>

          <div className="campo completo">
            <label htmlFor="nombre_cliente">Nombre del cliente</label>
            <input {...propsCampo('nombre_cliente')} maxLength={150} />
            {mensajeError('nombre_cliente')}
          </div>
        </div>
      </div>

      <div className="modal-pie">
        <button type="button" className="boton boton-secundario" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </button>
        <button type="submit" className="boton boton-primario" disabled={guardando}>
          {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar factura'}
        </button>
      </div>
    </form>
  );
}
