# Sistema de Gestión de Horarios — Frontend

Frontend del sistema de gestión de horarios de empleados. Construido con **Next.js 16** (App Router) y **React 19**, consume una API REST en Node.js/Express.

## Tecnologías

- **Next.js 16.5** + React 19 (App Router)
- **Tailwind CSS** para estilos
- **axios** para consumir la API
- **JWT** para autenticación (guardado en el cliente)
- **jspdf + html2canvas** para exportar reportes a PDF
- **react-toastify** para notificaciones
- **lucide-react** para iconos

## Requisitos

- Node.js 18+ (recomendado 20+)
- npm
- Backend corriendo en `http://localhost:3001` (ver proyecto `backend-sistema-gestion-usuarios`)

## Instalación y ejecución

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:3000` (si el puerto está ocupado, Next.js usará el siguiente disponible, ej. 3002).

## Variables de entorno

Crear un archivo `.env.local` en la raíz de `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_ENV=development
```

`NEXT_PUBLIC_API_URL` es la variable principal; `REACT_APP_API_URL` se mantiene por compatibilidad con código heredado del proyecto CRA. Si no se define ninguna, el cliente usa `http://localhost:3001/api` por defecto.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con Turbopack |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build de producción |
| `npm run lint` | Ejecuta el linter |

## Estructura del proyecto

```
frontend/
├── app/                      # App Router de Next.js (rutas reales)
│   ├── layout.js             # Layout raíz (navbar, providers)
│   ├── page.js               # Página inicial / redirect
│   ├── login/                # Inicio de sesión
│   ├── register/             # Registro de usuarios
│   ├── forgot-password/      # Recuperación de contraseña
│   ├── reset-password/       # Restablecer contraseña
│   ├── admin/                # Panel de administrador
│   │   ├── employees/        # CRUD de empleados
│   │   ├── schedules/        # Gestión de horarios
│   │   ├── schedule-requests/# Aprobación de solicitudes de horario
│   │   ├── employee-requests/# Solicitudes de empleados
│   │   └── notifications/    # Notificaciones del admin
│   ├── employee/             # Panel del empleado
│   │   ├── my-schedules/     # Sus horarios asignados
│   │   ├── my-requests/      # Sus solicitudes
│   │   ├── create-request/   # Crear solicitud
│   │   └── profile/          # Perfil del empleado
│   ├── user/                 # Área del usuario solicitante
│   └── not-found.js          # 404
├── src/                      # Código compartido (en migración desde CRA)
│   ├── components/           # Navbar, RoleGuard, ProtectedRoute
│   ├── contexts/             # AuthContext, EmployeesContext, SchedulesContext, etc.
│   ├── services/             # Capa de llamadas a la API (axios)
│   ├── pages/                # Páginas del proyecto CRA anterior
│   └── utils/                # pdfExport, helpers
└── next.config.js            # Configuración de Next.js
```

> **Nota:** `src/pages/` contiene el código del frontend original en Create React App. Las rutas activas están en `app/`; `src/` provee componentes, contextos y servicios compartidos. Existe un alias `react-router-dom` → `src/lib/router-compat.js` para compatibilidad durante la migración.

## Autenticación y roles

- Al registrarse, el usuario queda como **solicitante**.
- El admin lo aprueba y lo convierte en **empleado**.
- El login devuelve un **JWT** que se guarda en el cliente y se envía en cada petición (`Authorization: Bearer <token>`).
- `AuthContext` expone el usuario actual; `RoleGuard` y `ProtectedRoute` restringen el acceso por rol:
  - `admin` → panel `/admin`
  - `empleado` → panel `/employee`
  - `solicitante` → área `/user`

La seguridad real está en el backend: el frontend solo oculta opciones de UI.

## Despliegue

```bash
npm run build
npm start
```

Para producción, configurar `NEXT_PUBLIC_API_URL` apuntando a la URL pública del backend (ej. la instancia de Railway). El frontend puede desplegarse en Vercel, Railway u otro hosting Node.js.

## Notas de configuración (`next.config.js`)

- `reactStrictMode: true`
- `images.unoptimized: true` (sin optimización de imágenes de Next)
- `typescript.ignoreBuildErrors: true` — el proyecto es principalmente JavaScript; los archivos `.ts/.tsx` coexisten durante la migración
- Alias de Turbopack para `react-router-dom` (compatibilidad con componentes heredados de CRA)

## Flujo típico de uso

1. Registro en `/register` (rol solicitante).
2. El admin aprueba la solicitud en `/admin/employee-requests`.
3. El admin crea horarios en `/admin/schedules`.
4. El empleado ve sus turnos en `/employee/my-schedules`.
5. El empleado crea solicitudes de cambio en `/employee/create-request`.
6. El admin las aprueba/rechaza en `/admin/schedule-requests` y el empleado recibe notificación.
7. Reportes exportables a PDF desde las vistas de listados.
