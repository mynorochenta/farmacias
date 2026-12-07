# Farmacias Galeno: sistema de facturación

Aplicación web interna para registrar, buscar, editar y eliminar facturas. Solo entra personal con usuario asignado; no hay registro público.

- **Frontend y API:** Next.js 16 (JavaScript, App Router)
- **Base de datos:** PostgreSQL (Neon en producción), con SQL escrito a mano mediante `pg`
- **Seguridad:** contraseñas con bcrypt, sesión con JWT en una cookie `httpOnly`, y `proxy.js` (el middleware de Next.js) protegiendo páginas y API

## Usuarios de prueba

Los crea el script de datos iniciales (`npm run seed`):

| Rol           | Usuario  | Contraseña    | Puede hacer                              |
| ------------- | -------- | ------------- | ---------------------------------------- |
| Administrador | `admin`  | `Admin2026!`  | Facturas y la pantalla **Usuarios**      |
| Cajero        | `cajero` | `Cajero2026!` | Solo facturas                            |

NIT válidos para probar: `CF`, `1234567-9`, `576937-K`, `9876543-4`.

## Funcionalidades

- Login con usuario y contraseña. Las páginas y la API rechazan a quien no tenga sesión.
- Roles: el administrador crea, desactiva y reactiva usuarios; el cajero solo trabaja con facturas.
- Registro de facturas: serie, número, fecha, NIT, nombre del cliente y total.
- Tabla con búsqueda por número, NIT o cliente (sin importar tildes ni mayúsculas).
- Edición y eliminación desde la tabla; para eliminar se usa un modal de confirmación propio.
- Validaciones en el navegador y otra vez en el servidor:
  - todos los campos son obligatorios
  - el total debe ser mayor a 0
  - el NIT debe tener un dígito verificador válido (módulo 11), o ser `CF`
  - la serie y el número no se pueden repetir (restricción `UNIQUE` en la base)
- Montos en quetzales (`Q 1,250.00`) y fechas en formato `dd/mm/aaaa`.
- Estados de carga, mensaje cuando no hay datos, notificaciones al guardar, editar o eliminar, y diseño adaptable a celular.

## Cómo correrlo en tu computadora

Requisitos: Node.js 20 o superior y Git.

```bash
npm install
```

Crea el archivo `.env.local` copiando `.env.example` y completa los valores:

```
DATABASE_URL=postgres://postgres:postgres@localhost:5433/galeno
JWT_SECRET=un-texto-largo-y-aleatorio
```

Para generar `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Opción A: base de datos local (sin internet)

El proyecto incluye un PostgreSQL 17 portátil para desarrollo. En una terminal:

```bash
npm run db:local
```

Déjala abierta. En otra terminal:

```bash
npm run seed   # crea las tablas y los usuarios de prueba (borra los datos anteriores)
npm run dev    # abre http://localhost:3000
```

### Opción B: base de datos en Neon

Pon la cadena de conexión de Neon en `DATABASE_URL` y corre `npm run seed` y `npm run dev`. No necesitas `npm run db:local`.

### Nota sobre Windows

Si Windows tiene activado el *Control de aplicaciones* (Smart App Control), bloquea el compilador nativo de Next.js. Por eso el proyecto incluye `@next/swc-wasm-nodejs` y `next.config.mjs` le indica a Next.js que use esa versión. Por la misma razón, `npm run dev` y `npm run build` usan `--webpack` en lugar de Turbopack.

## Estructura de carpetas

```
├── app/
│   ├── layout.js                  Estructura HTML base y la fuente
│   ├── globals.css                Todos los estilos del sistema
│   ├── page.js                    Redirige "/" a /facturas
│   ├── login/page.js              Pantalla de inicio de sesión
│   ├── (sistema)/                 Pantallas internas (requieren sesión)
│   │   ├── layout.js              Revisa la sesión y dibuja el menú lateral y la barra superior
│   │   ├── facturas/page.js       Pantalla de facturas
│   │   └── usuarios/page.js       Pantalla de usuarios (solo administrador)
│   └── api/                       Backend: rutas de la API
│       ├── auth/login/route.js    POST: valida usuario y contraseña, crea la cookie
│       ├── auth/logout/route.js   POST: borra la cookie
│       ├── facturas/route.js      GET: listar y buscar  /  POST: crear
│       ├── facturas/[id]/route.js PUT: editar  /  DELETE: eliminar
│       ├── usuarios/route.js      GET: listar  /  POST: crear (solo administrador)
│       └── usuarios/[id]/route.js PATCH: activar o desactivar (solo administrador)
├── components/
│   ├── MarcoSistema.js            Menú lateral, barra superior y cerrar sesión
│   ├── PantallaFacturas.js        Tabla, búsqueda y modales de facturas
│   ├── FormularioFactura.js       Formulario para crear y editar facturas
│   ├── PantallaUsuarios.js        Tabla y formulario de usuarios
│   ├── Modal.js                   Ventana modal reutilizable
│   ├── Notificaciones.js          Avisos de "guardado", "eliminado", etc.
│   └── Iconos.js                  Íconos SVG
├── lib/
│   ├── db.js                      Conexión a PostgreSQL y función consultar()
│   ├── sesion.js                  Crear y verificar el token JWT
│   ├── auth.js                    Obtener el usuario actual y exigir sesión o rol en la API
│   ├── validaciones.js            Reglas de validación (factura, NIT, usuario)
│   ├── facturas.js                Utilidades de la API de facturas
│   ├── formato.js                 Formato de quetzales y fechas
│   └── api.js                     Función que usa el navegador para llamar a la API
├── db/schema.sql                  Tablas de la base de datos
├── scripts/
│   ├── seed.mjs                   Crea las tablas y carga datos iniciales
│   └── db-local.mjs               PostgreSQL local para desarrollo
├── proxy.js                       Middleware: protege páginas y API antes de que se ejecuten
└── .env.example                   Variables de entorno necesarias
```

## Base de datos

Ver [`db/schema.sql`](db/schema.sql). Dos tablas:

- `usuarios`: nombre, usuario (único), `password_hash`, rol (`admin` o `cajero`) y `activo`.
- `facturas`: serie, número, fecha, NIT, nombre del cliente, total y quién la registró. La restricción `UNIQUE (serie, numero)` impide duplicados y `CHECK (total > 0)` impide totales inválidos, aunque alguien se salte la API.

## Publicar en internet

Consulta [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md) para los pasos de Neon, GitHub y Vercel.
