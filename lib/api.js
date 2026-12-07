// Función que usan las pantallas para llamar a la API del backend.
// Envía y recibe JSON, y convierte las respuestas con error en excepciones.
export async function llamarApi(url, opciones = {}) {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });

  // Si la sesión venció, regresamos al login
  if (respuesta.status === 401) {
    window.location.href = '/login';
    throw new Error('Tu sesión venció. Inicia sesión de nuevo.');
  }

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    const error = new Error(datos.error || 'Ocurrió un error inesperado. Intenta de nuevo.');
    error.campos = datos.campos || {}; // errores por campo del formulario
    throw error;
  }

  return datos;
}
