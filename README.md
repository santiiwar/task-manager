# Task Manager

Aplicación web de gestión de tareas personales con un tablero de tres columnas: **Por hacer**, **En progreso** y **Completado**.

**Demo:** https://task-manager-sguerra.vercel.app/

> El backend corre en el plan gratis de Render, que apaga el servicio después de un rato sin uso.
> La primera request puede tardar **hasta un minuto** mientras se despierta; la app lo avisa con
> el mensaje "Despertando el servidor...". Después responde normal.

## Funcionalidades

- Registro e inicio de sesión con JWT
- Crear tareas con título y descripción opcional
- Editar el título y la descripción de una tarea
- Cambiar el estado de una tarea (Por hacer → En progreso → Completado)
- Eliminar tareas, con confirmación previa
- Cada usuario ve solo sus propias tareas
- Validaciones en frontend y backend, mensajes de error claros y aviso si el servidor no responde
- Diseño responsive: en pantallas chicas las columnas se apilan

## Arquitectura

```
┌──────────────────────┐   HTTPS + JWT   ┌───────────────────────────┐   JDBC + SSL   ┌──────────────────┐
│  Frontend Next.js    │ ──────────────▶ │  API REST Spring Boot     │ ─────────────▶ │  PostgreSQL      │
│  (Vercel)            │ ◀────────────── │  (Render, Docker)         │ ◀───────────── │  (Neon)          │
└──────────────────────┘      JSON       └───────────────────────────┘                └──────────────────┘
```

- El **frontend** es una app Next.js que llama a la API con `fetch`. En el navegador solo se guarda el token JWT.
- El **backend** es una API REST stateless: valida el JWT en cada request y solo devuelve las tareas del usuario autenticado.
- La **base de datos** es PostgreSQL. Hibernate crea y actualiza las tablas al arrancar (`ddl-auto=update`).

## Stack

**Frontend** (`frontend/`)
- Next.js 15 (App Router) con React 19 y TypeScript
- Tailwind CSS 4
- Componentes estilo shadcn/ui sobre Base UI, íconos de lucide-react

**Backend** (`backend/`)
- Java 21 y Spring Boot 3.4
- Spring Web (API REST), Spring Security y Spring Data JPA (Hibernate)
- Autenticación con JWT (jjwt 0.12) y contraseñas hasheadas con BCrypt
- Maven; Dockerfile multi-stage para el despliegue

**Base de datos**
- PostgreSQL 16 (Neon en producción, Docker en local)

### Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Health check (público) |
| POST | `/api/auth/register` | Crea un usuario y devuelve un JWT |
| POST | `/api/auth/login` | Devuelve un JWT |
| GET | `/api/tasks` | Lista las tareas del usuario autenticado |
| POST | `/api/tasks` | Crea una tarea (título obligatorio) |
| PUT | `/api/tasks/{id}` | Edita título, descripción y/o estado |
| DELETE | `/api/tasks/{id}` | Elimina una tarea |

Las rutas de `/api/tasks` requieren el header `Authorization: Bearer <token>`; sin token o con un token vencido responden `401`.

## Cómo correrlo en local

### Requisitos

- Docker (para el Postgres local)
- Java 21 o superior y Maven 3.9
- Node.js 20 o superior

### 1. Base de datos

```bash
docker compose up -d
```

Levanta PostgreSQL 16 en `localhost:5433` (base `taskmanager`, usuario y contraseña `postgres`, solo para desarrollo).
Se usa el puerto 5433 para no chocar con un Postgres instalado en la máquina.

### 2. Backend

```bash
cd backend
export JWT_SECRET="$(openssl rand -base64 48)"
mvn spring-boot:run
```

La API queda en http://localhost:8080 (probala con `curl localhost:8080/health`).
Sin `DATABASE_URL` se conecta al Postgres del paso 1.

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local     # y poner NEXT_PUBLIC_API_URL=http://localhost:8080
npm install
npm run dev
```

La app queda en http://localhost:3005.

### Tests y builds

```bash
cd backend && mvn test            # necesita el Postgres del paso 1 levantado
cd backend && mvn package         # genera target/taskmanager-0.0.1-SNAPSHOT.jar
cd backend && docker build -t taskmanager-backend .
cd frontend && npm run build && npm run lint
```

## Variables de entorno

Hay un `.env.example` en `backend/` y otro en `frontend/`, sin valores reales. Los `.env` están en el `.gitignore`.

**Backend**

| Variable | Obligatoria | Descripción |
|---|---|---|
| `JWT_SECRET` | **Sí** | Clave para firmar los JWT, mínimo 32 caracteres. Si falta, la app no arranca. Generarla con `openssl rand -base64 48` |
| `DATABASE_URL` | En producción | Connection string de PostgreSQL. Acepta el formato de Neon tal cual (`postgresql://usuario:clave@host/base?sslmode=require`) o una URL `jdbc:postgresql://...`. Sin definir, usa el Postgres local |
| `CORS_ALLOWED_ORIGINS` | En producción | Orígenes del frontend permitidos, separados por coma. Por defecto `http://localhost:3000,http://localhost:3005` |
| `PORT` | No | Puerto HTTP. Render lo define solo; por defecto 8080 |
| `DB_POOL_SIZE` | No | Máximo de conexiones a la base, por defecto 5 |

**Frontend**

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base del backend, sin `/` al final. Se incorpora al build, así que cambiarla requiere volver a deployar |

## Despliegue

- **Base de datos:** proyecto en [Neon](https://neon.tech), plan gratis.
- **Backend:** servicio web Docker en [Render](https://render.com), plan gratis, definido en `render.yaml` (Blueprint) con health check en `/health`.
- **Frontend:** [Vercel](https://vercel.com), con `NEXT_PUBLIC_API_URL` apuntando a la URL de Render.

## Estructura de carpetas

```
task-manager/
├── docker-compose.yml               Postgres para desarrollo local
├── render.yaml                      Blueprint de Render para el backend
├── backend/                         API REST (Spring Boot)
│   ├── Dockerfile
│   ├── pom.xml
│   ├── .env.example
│   └── src/
│       ├── main/java/com/sguerra/taskmanager/
│       │   ├── auth/                Registro, login y JWT (controller, service, filtro)
│       │   ├── config/              Spring Security, CORS y lectura de DATABASE_URL
│       │   ├── health/              Endpoint /health
│       │   ├── task/                Entidad, repositorio, servicio y controller de tareas
│       │   └── user/                Entidad y repositorio de usuarios
│       ├── main/resources/          application.properties
│       └── test/                    Tests
└── frontend/                        App web (Next.js)
    ├── .env.example
    ├── app/
    │   ├── login/                   Inicio de sesión
    │   ├── register/                Registro
    │   └── tasks/                   Tablero de tareas
    ├── components/                  Diálogo de confirmación, aviso de servidor y componentes UI
    └── lib/                         Cliente de la API, sesión y manejo de errores
```

---

Desarrollado con asistencia de [Claude Code](https://claude.com/claude-code).
