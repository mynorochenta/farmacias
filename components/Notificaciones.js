'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { IconoCorrecto, IconoAlerta } from './Iconos';

// Notificaciones pequeñas en la esquina inferior ("toasts").
// Cualquier pantalla puede mostrarlas con: const notificar = useNotificar();

const ContextoNotificaciones = createContext(() => {});

export function ProveedorNotificaciones({ children }) {
  const [lista, setLista] = useState([]);

  const notificar = useCallback((mensaje, tipo = 'exito') => {
    const id = Date.now() + Math.random();
    setLista((actual) => [...actual, { id, mensaje, tipo }]);
    // Cada notificación desaparece sola a los 4 segundos
    setTimeout(() => {
      setLista((actual) => actual.filter((n) => n.id !== id));
    }, 4000);
  }, []);

  return (
    <ContextoNotificaciones.Provider value={notificar}>
      {children}
      <div className="notificaciones" role="status" aria-live="polite">
        {lista.map((n) => (
          <div key={n.id} className={`notificacion ${n.tipo === 'error' ? 'error' : ''}`}>
            {n.tipo === 'error' ? <IconoAlerta /> : <IconoCorrecto />}
            <span>{n.mensaje}</span>
          </div>
        ))}
      </div>
    </ContextoNotificaciones.Provider>
  );
}

export function useNotificar() {
  return useContext(ContextoNotificaciones);
}
