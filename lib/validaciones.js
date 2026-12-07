// Validaciones compartidas: las usa el formulario (navegador) y la API (servidor).
// El servidor siempre vuelve a validar, porque el navegador se puede saltar.

// Valida un NIT de Guatemala con su dígito verificador (módulo 11).
// Ejemplos válidos: 1234567-9, 576937-K. También acepta "CF".
export function nitEsValido(nit) {
  const limpio = String(nit || '').replace(/[\s-]/g, '').toUpperCase();
  if (limpio === 'CF') return true;
  if (!/^\d{1,12}[0-9K]$/.test(limpio)) return false;

  const cuerpo = limpio.slice(0, -1);
  const verificador = limpio.slice(-1);

  // Cada dígito se multiplica por un factor que baja desde (largo + 1) hasta 2
  let suma = 0;
  let factor = cuerpo.length + 1;
  for (const digito of cuerpo) {
    suma += Number(digito) * factor;
    factor--;
  }
  const resultado = (11 - (suma % 11)) % 11;
  const esperado = resultado === 10 ? 'K' : String(resultado);
  return verificador === esperado;
}

// Deja el NIT en un formato uniforme: "CF" o "1234567-9".
export function normalizarNit(nit) {
  const limpio = String(nit || '').replace(/[\s-]/g, '').toUpperCase();
  if (limpio === 'CF') return 'CF';
  return `${limpio.slice(0, -1)}-${limpio.slice(-1)}`;
}

// Revisa los datos de una factura. Devuelve un objeto con un mensaje por campo;
// si el objeto queda vacío, los datos son válidos.
export function validarFactura(datos) {
  const errores = {};
  const serie = String(datos.serie || '').trim();
  const numero = String(datos.numero ?? '').trim();
  const fecha = String(datos.fecha || '').trim();
  const nit = String(datos.nit_cliente || '').trim();
  const nombre = String(datos.nombre_cliente || '').trim();
  const total = String(datos.total ?? '').trim();

  if (!serie) errores.serie = 'Ingresa la serie.';
  else if (!/^[A-Za-z0-9]{1,10}$/.test(serie)) errores.serie = 'La serie solo admite letras y números (máximo 10).';

  if (!numero) errores.numero = 'Ingresa el número de factura.';
  else if (!/^\d{1,15}$/.test(numero) || Number(numero) <= 0) errores.numero = 'El número debe ser un entero mayor a 0.';

  if (!fecha) errores.fecha = 'Selecciona la fecha.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || isNaN(Date.parse(fecha))) errores.fecha = 'La fecha no es válida.';

  if (!nit) errores.nit_cliente = 'Ingresa el NIT o escribe CF.';
  else if (!nitEsValido(nit)) errores.nit_cliente = 'El NIT no es válido. Revisa el dígito verificador o usa CF.';

  if (!nombre) errores.nombre_cliente = 'Ingresa el nombre del cliente.';
  else if (nombre.length > 150) errores.nombre_cliente = 'El nombre admite máximo 150 caracteres.';

  if (!total) errores.total = 'Ingresa el total.';
  else if (!/^\d+(\.\d{1,2})?$/.test(total)) errores.total = 'El total debe ser un número con máximo 2 decimales.';
  else if (Number(total) <= 0) errores.total = 'El total debe ser mayor a 0.';
  else if (Number(total) >= 10000000000) errores.total = 'El total es demasiado grande.';

  return errores;
}

export function validarUsuario(datos) {
  const errores = {};
  const nombre = String(datos.nombre || '').trim();
  const usuario = String(datos.usuario || '').trim();
  const password = String(datos.password || '');

  if (!nombre) errores.nombre = 'Ingresa el nombre completo.';
  if (!usuario) errores.usuario = 'Ingresa el nombre de usuario.';
  else if (!/^[a-z0-9._]{3,50}$/.test(usuario)) errores.usuario = 'Usa de 3 a 50 caracteres: minúsculas, números, punto o guion bajo.';
  if (password.length < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres.';
  if (!['admin', 'cajero'].includes(datos.rol)) errores.rol = 'Selecciona un rol.';

  return errores;
}
