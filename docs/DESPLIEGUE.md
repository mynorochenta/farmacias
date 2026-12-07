# Publicar el sistema: Neon, GitHub y Vercel

Sigue los pasos en este orden. Cada parte depende de la anterior.

## 1. Crear la base de datos en Neon

1. Entra a <https://neon.tech> y crea una cuenta (puedes usar tu cuenta de GitHub).
2. Crea un proyecto nuevo:
   - **Project name:** `farmacias-galeno`
   - **Postgres version:** 17
   - **Region:** AWS US East (es la más cercana a Guatemala)
3. En el panel del proyecto, haz clic en **Connect**.
4. Verifica que esté activada la opción **Connection pooling** y copia la cadena de conexión. Se ve así:
   ```
   postgresql://neondb_owner:XXXX@ep-algo-123-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```
5. En tu computadora, abre `.env.local` y reemplaza `DATABASE_URL` por esa cadena.
6. Crea las tablas y los usuarios de prueba en Neon:
   ```bash
   npm run seed
   ```
   Debe decir "Tablas creadas", "Usuarios creados" y "Facturas de ejemplo creadas".
7. Prueba con `npm run dev`. Ya no necesitas `npm run db:local`.
8. Para comprobarlo, en Neon abre **Tables** y verás `usuarios` y `facturas` con datos.

## 2. Subir el código a GitHub

1. Entra a <https://github.com/new>.
2. **Repository name:** `farmacias-galeno`. No marques "Add a README" (el proyecto ya tiene uno).
3. Haz clic en **Create repository**.
4. En la terminal, dentro de la carpeta del proyecto (cambia `TU_USUARIO`):
   ```bash
   git remote add origin https://github.com/TU_USUARIO/farmacias-galeno.git
   git push -u origin main
   ```
   La primera vez, Git abrirá una ventana para iniciar sesión en GitHub.
5. Recarga la página del repositorio y revisa que estén los archivos.
   **El archivo `.env.local` NO debe aparecer**: contiene tus claves y está excluido en `.gitignore`.

## 3. Publicar en Vercel

1. Entra a <https://vercel.com> e inicia sesión con tu cuenta de GitHub.
2. Haz clic en **Add New** y luego en **Project**.
3. Busca el repositorio `farmacias-galeno` y haz clic en **Import**.
4. Vercel detecta Next.js automáticamente. No cambies los comandos.
5. Abre **Environment Variables** y agrega dos variables:

   | Nombre         | Valor                                                    |
   | -------------- | -------------------------------------------------------- |
   | `DATABASE_URL` | La misma cadena de Neon del paso 1                       |
   | `JWT_SECRET`   | Un texto nuevo, largo y aleatorio (genéralo como se indica abajo) |

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
6. Haz clic en **Deploy** y espera de 1 a 2 minutos.
7. Abre la dirección que te da Vercel (por ejemplo `farmacias-galeno.vercel.app`) e inicia sesión con `admin` / `Admin2026!`.

### Si algo falla

- **"Tu sesión venció" al iniciar sesión o error 500:** revisa que las dos variables estén bien escritas en Vercel (Settings, luego Environment Variables). Después de cambiarlas, ve a **Deployments** y elige **Redeploy**.
- **"Usuario o contraseña incorrectos":** el `seed` no se ejecutó contra Neon. Repite el paso 1.6 con la cadena de Neon en `.env.local`.
- **Ver errores:** en Vercel, abre el proyecto y entra a **Logs**.

## Actualizar después de un cambio

Cada vez que subas cambios a GitHub, Vercel publica la nueva versión automáticamente:

```bash
git add .
git commit -m "Describe el cambio"
git push
```
