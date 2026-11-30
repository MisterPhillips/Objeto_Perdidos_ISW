# Objetos Perdidos

Aplicación web para registrar, buscar y gestionar objetos perdidos en un campus universitario. Permite consultar objetos y puntos de retiro en un mapa, y ofrece herramientas de administración y registro de entregas según el rol del usuario.

## Funcionalidades

- Registro e inicio de sesión con roles de estudiante, funcionario y administrador.
- El RUT es obligatorio y único para las cuentas de usuario.
- Catálogo de objetos disponibles con búsqueda, filtros y paginación del lado del servidor (12 objetos por página en la interfaz).
- Los estudiantes pueden ver la categoría y el punto de retiro de los objetos privados, pero no su descripción ni imagen. Funcionarios y administradores sí pueden ver esos datos.
- Mapa interactivo para explorar ubicaciones.
- Gestión de objetos, imágenes y documentos personales por funcionarios.
- Al registrar un documento personal, el sistema busca una cuenta asociada al RUT del propietario y puede enviarle un aviso por correo. Si no puede enviar el correo, el documento permanece registrado y la interfaz informa el resultado.
- Para registrar una entrega, el funcionario verifica el RUT de un usuario universitario activo. El sistema marca el objeto como entregado, registra quién lo retiró y quién gestionó la entrega, y puede enviar un comprobante por correo.
- Historial de retiros con filtros y paginación.
- Administración de usuarios, categorías y puntos de retiro.
- Bitácora administrativa de cambios en usuarios y categorías.

## Tecnologías

- **Frontend:** React, Vite, React Router, Tailwind CSS y Leaflet.
- **Backend:** Node.js, Express y Prisma ORM.
- **Base de datos:** PostgreSQL.

## Requisitos

- Node.js compatible con Vite 8 (20.19+ o 22.12+).
- npm.
- Una instancia de PostgreSQL.

## Configuración local

### 1. Configurar el backend

Desde la raíz del repositorio:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edita `backend/.env` y configura la conexión a PostgreSQL. Por ejemplo:

```env
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/objetos_perdidos?schema=public"
PORT=3000
```

Completa las variables `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` y `SMTP_FROM` si necesitas habilitar el envío de correos. Sin una configuración SMTP válida, las operaciones principales se guardan igualmente, pero no se envían notificaciones.

Genera el cliente de Prisma, aplica las migraciones y, opcionalmente, carga los datos de prueba:

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
```

Inicia la API en modo desarrollo:

```powershell
npm run dev
```

La API estará disponible en `http://localhost:3000/api`. El endpoint `GET /api/health` permite comprobar la conexión con la base de datos. El backend también intenta servir el frontend compilado desde `frontend/dist` en el puerto indicado por `WEB_PORT` (3001 por defecto); para el desarrollo habitual, utiliza Vite como se indica a continuación.

### Despliegue en producción

Configura `DATABASE_URL` y, si corresponde, las variables SMTP en el entorno del servidor. Desde la carpeta `backend`, genera el cliente Prisma y aplica las migraciones ya creadas:

```powershell
npm run db:generate
npx prisma migrate deploy
npm start
```

`npm start` también ejecuta `db:generate`. Asegúrate de que la plataforma inicie el backend con `npm start` o ejecute explícitamente la generación del cliente durante el despliegue. Para producción, usa `prisma migrate deploy`; `npm run db:migrate` está destinado al desarrollo.

Antes de compilar el frontend para producción, configura `VITE_API_URL` con la URL pública de la API. Vite incorpora ese valor en la compilación, por lo que cambiarlo después requiere volver a compilar.

### 2. Configurar el frontend

En otra terminal, desde la raíz del repositorio:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

El frontend estará disponible en la dirección local que indique Vite (normalmente `http://localhost:5173`). La variable `VITE_API_URL` de `frontend/.env` debe apuntar a la API; su valor de ejemplo es `http://localhost:3000/api`.

## Cuentas de prueba

`npm run db:seed` crea cuentas locales para probar los distintos roles:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin.prueba@alumnos.ubiobio.cl` | `admin123` |
| Funcionario | `funcionario.prueba@alumnos.ubiobio.cl` | `funcionario123` |
| Estudiante | `estudiante.prueba@alumnos.ubiobio.cl` | `estudiante123` |

Estas credenciales son únicamente para desarrollo local. No las uses en un entorno compartido o de producción.

## Comandos útiles

Ejecuta estos comandos desde la carpeta indicada:

| Carpeta | Comando | Descripción |
|---|---|---|
| `backend` | `npm run dev` | Inicia el backend con recarga automática. |
| `backend` | `npm start` | Inicia el backend sin recarga automática. |
| `backend` | `npm run db:generate` | Genera el cliente de Prisma. |
| `backend` | `npm run db:migrate` | Crea o aplica migraciones de desarrollo. |
| `backend` | `npm run db:seed` | Carga datos de prueba en la base de datos. |
| `backend` | `npm run db:studio` | Abre Prisma Studio. |
| `frontend` | `npm run dev` | Inicia Vite para desarrollo. |
| `frontend` | `npm run build` | Genera la compilación de producción en `frontend/dist`. |
| `frontend` | `npm run preview` | Sirve localmente la compilación de producción. |
| `frontend` | `npm run lint` | Ejecuta ESLint. |

Para preparar la versión web que sirve el backend, ejecuta `npm run build` en `frontend`. Si el puerto web predeterminado está ocupado, configura `WEB_PORT` en `backend/.env`.

## API

Las rutas de la API usan el prefijo `/api`. Los grupos principales son:

- `/register`, `/login`: registro e inicio de sesión.
- `/objeto`: consulta y gestión de objetos. `GET /api/objeto` admite búsqueda, filtros y paginación; la respuesta incluye los objetos de la página y el total de resultados.
- `/categorias`: consulta y administración de categorías.
- `/puntos-retiro`: consulta y administración de puntos de retiro.
- `/retiros`: verificación de retirantes, registro de entregas e historial. El flujo de la interfaz usa este grupo para registrar entregas.
- `/usuarios`: administración de usuarios.

Las operaciones de gestión requieren autenticación y, según el recurso, permisos de funcionario o administrador.

## Estructura del proyecto

```text
backend/
  prisma/       Esquema, migraciones y datos iniciales
  src/          Rutas, controladores, servicios y middlewares
frontend/
  src/          Páginas, componentes y servicios del cliente web
```
