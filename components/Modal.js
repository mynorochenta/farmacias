'use client';

import { useEffect, useRef } from 'react';
import { IconoCerrar } from './Iconos';

// Ventana modal propia, basada en el elemento <dialog> de HTML.
// <dialog> ya bloquea el fondo, mantiene el foco adentro y se cierra con Esc.
export default function Modal({ abierto, titulo, onCerrar, pequeno = false, children }) {
  const referencia = useRef(null);

  useEffect(() => {
    const dialogo = referencia.current;
    if (abierto && !dialogo.open) {
      dialogo.showModal();
      // Si el modal tiene un formulario, el cursor empieza en el primer campo
      dialogo.querySelector('input, select')?.focus();
    }
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={referencia}
      className={`modal ${pequeno ? 'pequeno' : ''}`}
      aria-labelledby="titulo-modal"
      onCancel={(evento) => {
        evento.preventDefault();
        onCerrar();
      }}
    >
      {abierto && (
        <>
          <div className="modal-encabezado">
            <h2 id="titulo-modal">{titulo}</h2>
            <button type="button" className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
              <IconoCerrar />
            </button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
