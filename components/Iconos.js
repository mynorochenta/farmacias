// Íconos en SVG para no depender de librerías externas.
// Todos usan el color del texto (currentColor).

function Icono({ children, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function SimboloGaleno(props) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="marca-simbolo" {...props}>
      <rect width="40" height="40" rx="9" fill="#2f9e6f" />
      <path d="M16 8h8v8h8v8h-8v8h-8v-8H8v-8h8z" fill="#fff" />
      <path d="M16 24h8v8h-8z" fill="#d6efe3" />
    </svg>
  );
}

export function IconoFactura(props) {
  return (
    <Icono {...props}>
      <path d="M6 3h9l4 4v14l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L6 21z" />
      <path d="M9 9h6M9 13h6M9 17h3" />
    </Icono>
  );
}

export function IconoUsuarios(props) {
  return (
    <Icono {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.5 3.5 5.2" />
    </Icono>
  );
}

export function IconoSalir(props) {
  return (
    <Icono {...props}>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M10 16l-4-4 4-4M6 12h10" />
    </Icono>
  );
}

export function IconoBuscar(props) {
  return (
    <Icono {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </Icono>
  );
}

export function IconoMas(props) {
  return (
    <Icono {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icono>
  );
}

export function IconoEditar(props) {
  return (
    <Icono {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
    </Icono>
  );
}

export function IconoEliminar(props) {
  return (
    <Icono {...props}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </Icono>
  );
}

export function IconoCerrar(props) {
  return (
    <Icono {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icono>
  );
}

export function IconoMenu(props) {
  return (
    <Icono {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icono>
  );
}

export function IconoCorrecto(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </Icono>
  );
}

export function IconoAlerta(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </Icono>
  );
}
