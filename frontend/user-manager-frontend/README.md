# ⚛️ Go User Manager - Frontend

[![React Version](https://img.shields.io/badge/React-19.2-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.3-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)

Este directorio contiene la aplicación frontend SPA (Single Page Application) desarrollada con **React 19**, **TypeScript** y **Vite**.

---

## 🏗️ Arquitectura de Carpetas: Feature-First (Vertical Slices)

El frontend está estructurado siguiendo la arquitectura **Feature-First (orientada a dominios)** para garantizar máxima modularidad, aislamiento y escalabilidad.

```
src/
├── hooks/                     # Consultas paginadas compartidas (useSearchResults)
├── components/                # Componentes UI agnósticos al dominio (Design System)
│   └── ui/                    # Modal (Compound Component), AvatarPreviewModal, UserAvatar, ImageCropperModal, Pagination
├── context/                   # Contextos globales (ThemeContext - Auto Dark Mode)
├── features/                  # 🚀 Módulos independientes de negocio
│   ├── audit/                 # 📋 Módulo de Auditoría (AuditLogsPage, AuditDetailModal, tipos)
│   ├── auth/                  # Módulo de Autenticación
│   │   ├── context/           # AuthContext & AuthProvider
│   │   ├── pages/             # LoginPage, RecoverPasswordPage (React 19 Form Actions)
│   │   └── types/             # auth.types.ts
│   ├── profile/               # Perfil del usuario autenticado
│   ├── users/                 # Módulo de Gestión de Usuarios
│   │   ├── components/        # UserForm
│   │   ├── mappers/           # user.mapper.ts
│   │   ├── modals/            # CreateUserModal, EditUserModal, DeleteUserModal
│   │   ├── pages/             # UsersPage
│   │   └── types/             # user.ts
│   └── settings/              # Módulo de Configuración
│       └── pages/             # SettingsPage (Selector de Tema)
├── layouts/                   # Layouts principales de navegación (DashboardLayout - Mobile Drawer + Sidebar)
├── routes/                    # Configuración de enrutamiento y guardias (ProtectedRoute)
├── services/                  # Cliente API HTTP e interceptores (api.service.ts)
├── types/                     # Tipos globales de API (query.ts, response.ts)
├── utils/                     # Utilidades (gravatar.ts)
├── App.tsx                    # Enrutador principal de la aplicación
├── main.tsx                   # Punto de entrada de React con ThemeProvider y AuthProvider
└── index.css                  # Estilos globales, tokens OKLCH y Tailwind CSS v4
```

---

## Mantenimiento de los componentes React

### Consultas paginadas

[UsersPage](src/features/users/pages/UsersPage.tsx) y [AuditLogsPage](src/features/audit/pages/AuditLogsPage.tsx) construyen sus propios filtros. El hook [useSearchResults](src/hooks/useSearchResults.ts) gestiona la carga, los errores y la recarga.

```tsx
const search = useCallback(
  () => apiService.searchUsers({
    pagination: { page, length: pageSize },
    filters: {},
    orderBy: {},
  }),
  [page, pageSize],
);

const { items, totalCount, loading, error, reload } =
  useSearchResults(search, "Error al buscar usuarios");
```

Incluye en las dependencias de `useCallback` cada valor que cambie la consulta. Después de guardar o eliminar un registro, llama a `reload()` para actualizar la página actual. Mientras llega la respuesta, las filas visibles pueden corresponder a la consulta anterior. El hook descarta las respuestas que llegan tarde.

### Contextos y formularios

[main.tsx](src/main.tsx) monta ambos proveedores. Importa `useAuth` desde [AuthContext.ts](src/features/auth/context/AuthContext.ts) y `useTheme` desde [ThemeContext.ts](src/context/ThemeContext.ts). Mantén los proveedores en archivos separados para que Fast Refresh pueda actualizar los componentes.

[UserForm](src/features/users/components/UserForm.tsx) lee los valores iniciales al montarse. [EditUserModal](src/features/users/modals/EditUserModal.tsx) usa `key={user.id}` para conservar el borrador durante una actualización del mismo usuario y reiniciarlo al cambiar de usuario. Cerrar el modal descarta el borrador.

## 🛠️ Tecnologías y Librerías

- **React 19**: Form Actions nativos (`action={...}`), concurrencia (`useTransition`) y compilador automático.
- **TypeScript 6**: Tipado estático estricto para garantizar seguridad en tiempo de desarrollo.
- **Vite 8**: Servidor de desarrollo con Hot Module Replacement (HMR) ultrarrápido y bundler de producción.
- **Tailwind CSS v4 & Styled Components**: Estilizado dinámico con tokens OKLCH y soporte para modo oscuro automático.
- **Lucide React**: Iconografía vectorial para evitar emojis del sistema operativo.
- **Google Fonts**: *Space Grotesk* (encabezados de exhibición), *Inter* (cuerpo de texto) y *JetBrains Mono* (código).
- **React Router DOM v7**: Enrutamiento declarativo del lado del cliente.
- **Oxlint**: Linter ultrarrápido configurado para React y TypeScript.



---

## 🚀 Comandos de Desarrollo

### Instalar Dependencias
```bash
pnpm install
```

### Servidor de Desarrollo (Vite HMR)
```bash
pnpm dev
```
Accede a la aplicación en `http://localhost:5173`.

### Compilación para Producción
```bash
pnpm build
```
Compila el bundle estático en la carpeta `../../web/`, el cual es embebido directamente por el backend de Go mediante `go:embed`.

### Linter (Oxlint)
```bash
pnpm lint
```

### Previsualizar Build de Producción
```bash
pnpm preview
```
