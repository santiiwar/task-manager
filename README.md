# Task Manager

Aplicación web de gestión de tareas personales con un tablero de tres columnas: **Por hacer**, **En progreso** y **Completado**.

**Demo:** https://task-manager-sguerra.vercel.app/

## Funcionalidades

- Registro e inicio de sesión de usuarios
- Crear tareas con título y descripción opcional
- Editar el título y la descripción de una tarea
- Cambiar el estado de una tarea (Por hacer → En progreso → Completado)
- Eliminar tareas, con confirmación previa
- Cada usuario ve solo sus propias tareas
- Diseño responsive: en pantallas chicas las columnas se apilan

> **Nota sobre la demo:** la versión publicada del frontend guarda los datos en el `localStorage` del navegador
> (ver `frontend/lib/api.ts`), por lo que funciona sin el backend: las cuentas y tareas quedan en el navegador
> donde se crearon. El backend en Spring Boot es una API REST independiente que está en este mismo repositorio.

## Stack

**Frontend** (`frontend/`)
- Next.js 15 (App Router) con React 19 y TypeScript
- Tailwind CSS 4
- Componentes estilo shadcn/ui sobre Base UI, íconos de lucide-react
- Desplegado en Vercel

**Backend** (`backend/`)
- Java 24 y Spring Boot 3.4
- Spring Web (API REST), Spring Security y Spring Data JPA (Hibernate)
- Autenticación con JWT (jjwt 0.12) y contraseñas hasheadas con BCrypt
- Maven y Dockerfile para el despliegue

**Base de datos**
- PostgreSQL (el esquema lo genera Hibernate con `ddl-auto=update`)

### Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Crea un usuario y devuelve un JWT |
| POST | `/api/auth/login` | Devuelve un JWT |
| GET | `/api/tasks` | Lista las tareas del usuario autenticado |
| POST | `/api/tasks` | Crea una tarea (título obligatorio) |
| PUT | `/api/tasks/{id}` | Edita título, descripción y/o estado |
| DELETE | `/api/tasks/{id}` | Elimina una tarea |

Las rutas de `/api/tasks` requieren el header `Authorization: Bearer <token>`.

## Cómo correrlo en local

### Requisitos

- Node.js 20 o superior
- Java 24 (JDK) y Maven 3.9
- PostgreSQL (solo para el backend)

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Queda disponible en http://localhost:3005. El frontend no necesita variables de entorno.

Build de producción:

```bash
npm run build
npm start
```

### Backend

1. Crear la base de datos:

   ```bash
   createdb taskmanager
   ```

2. Configurar las variables de entorno. En `backend/.env.example` están las necesarias (sin valores reales):

   | Variable | Obligatoria | Descripción |
   |---|---|---|
   | `DB_URL` | No (por defecto `jdbc:postgresql://localhost:5432/taskmanager`) | URL JDBC de PostgreSQL |
   | `DB_USERNAME` | No (por defecto `postgres`) | Usuario de la base |
   | `DB_PASSWORD` | No (por defecto `postgres`) | Contraseña de la base |
   | `JWT_SECRET` | **Sí** | Clave para firmar los tokens, mínimo 32 caracteres |

   Spring Boot no lee archivos `.env` solo; hay que exportar las variables en la terminal. Por ejemplo, en bash:

   ```bash
   cd backend
   cp .env.example .env   # completar los valores
   set -a && source .env && set +a
   ```

3. Levantar la API:

   ```bash
   mvn spring-boot:run
   ```

   Queda disponible en http://localhost:8080.

Para generar el `.jar`:

```bash
mvn package -DskipTests
java -jar target/taskmanager-0.0.1-SNAPSHOT.jar
```

El test incluido (`contextLoads`) levanta la aplicación completa, así que `mvn test` necesita PostgreSQL corriendo y las variables de entorno configuradas.

## Estructura de carpetas

```
task-manager/
├── backend/                         API REST (Spring Boot)
│   ├── Dockerfile
│   ├── pom.xml
│   ├── .env.example                 Variables de entorno de ejemplo
│   └── src/main/
│       ├── java/com/sguerra/taskmanager/
│       │   ├── auth/                Registro, login y JWT (controller, service, filtro)
│       │   ├── config/              Spring Security y CORS
│       │   ├── task/                Entidad, repositorio, servicio y controller de tareas
│       │   └── user/                Entidad y repositorio de usuarios
│       └── resources/
│           └── application.properties
└── frontend/                        App web (Next.js)
    ├── app/
    │   ├── login/                   Inicio de sesión
    │   ├── register/                Registro
    │   └── tasks/                   Tablero de tareas
    ├── components/                  Diálogo de confirmación y componentes UI
    └── lib/                         Acceso a datos, sesión y manejo de errores
```

---

Desarrollado con asistencia de [Claude Code](https://claude.com/claude-code).
