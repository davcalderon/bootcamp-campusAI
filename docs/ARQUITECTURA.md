# Arquitectura de CampusIA

## Vista general

```
Navegador (SPA en public/js, hash router)
        │  fetch JSON  (cookie de sesión HttpOnly)
        ▼
src/core/http.js ── parsea, exige JSON, resuelve usuario, traduce errores → status
        │
src/core/router.js ── encuentra la ruta registrada por el dominio
        ▼
domains/<d>/router.js    ← autenticación (requireUser/requireRole), status 201
        ▼
domains/<d>/service.js   ← reglas de negocio y permisos sobre recursos
        ▼
domains/<d>/repository.js← SQL parametrizado
        ▼
SQLite (node:sqlite)  ── esquema versionado en database/migrations
```

## Ciclo de vida de una petición

1. `http.js` descarta lo que no es `/api/*` (sirve los archivos de `public/`; cualquier ruta desconocida devuelve `index.html`).
2. Busca la ruta. Si no existe, responde 404.
3. Si el método no es GET, exige `Content-Type: application/json` (si no, 415) y parsea el cuerpo (máximo 1 MB).
4. Lee la cookie `sid` y obtiene el usuario con `authService.userFromToken`.
5. Llama al handler con `ctx = { params, query, body, user, token, status, setCookie }`.
6. Responde `ctx.status` con el JSON devuelto. Si se lanzó un error, `statusFor(err)` decide el código.

## Grafo de dependencias entre servicios

Solo `src/app.js` conoce este grafo. Los dominios reciben sus dependencias por constructor.

```
ProgressService        (interno: avance de contenido y de responsabilidades)
   ▲         ▲
   │         │
CertificateService   CourseService  (catálogo, CRUD, política de acceso)
   ▲   ▲               ▲   ▲   ▲   ▲
   │   └───────┐       │   │   │   └──────────── DiscussionService
   │           │       │   │   └──────────────── ContentService
   │      LearningService ─┘   │
   └───── ResponsibilityService┘

AuthService, AdminService: independientes
```

Regla práctica: si el dominio A necesita algo de B, inyecta `bService` en el constructor de `AService` desde `app.js`. Nunca uses `import` entre dominios.

## Modelo de datos

```mermaid
erDiagram
  users ||--o{ sessions : tiene
  users ||--o{ courses : "instruye (instructor_id)"
  courses ||--o{ modules : contiene
  modules ||--o{ lessons : contiene
  lessons ||--o{ quiz_questions : "tiene (si type=quiz)"
  users ||--o{ enrollments : ""
  courses ||--o{ enrollments : ""
  users ||--o{ lesson_progress : ""
  lessons ||--o{ lesson_progress : ""
  users ||--o{ quiz_attempts : ""
  lessons ||--o{ quiz_attempts : ""
  courses ||--o{ responsibilities : define
  responsibilities ||--o{ submissions : recibe
  users ||--o{ submissions : entrega
  users ||--o{ certificates : obtiene
  courses ||--o{ certificates : ""
  courses ||--o{ discussions : ""
  discussions ||--o{ discussions : "respuestas (parent_id)"
```

| Tabla | Notas |
|---|---|
| `users` | `role`: student, instructor o admin; el email es único sin distinguir mayúsculas |
| `sessions` | Token aleatorio de 32 bytes; expira a los 7 días |
| `courses` | `published` 0/1; `color` en hexadecimal para la UI |
| `modules`, `lessons`, `responsibilities` | Ordenados por `position` |
| `lessons.type` | `reading`, `video` o `quiz` |
| `quiz_questions.options` | Arreglo JSON de strings; `correct_index` empieza en 0 |
| `enrollments.completed_at` | Se fija al completar el 100 % del contenido |
| `quiz_attempts` | Historial completo; la lección se marca completada al primer intento aprobado |
| `submissions.status` | `pending`, `approved` o `changes_requested`; una por (responsabilidad, usuario) |
| `certificates.code` | `CIA-XXXXXXXXXX`, público y verificable |
| `schema_migrations` | Lo gestiona el migrador: nombre y checksum de cada migración aplicada |

## Catálogo de endpoints

Acceso: **Público** (sin sesión) · **Sesión** (cualquier usuario autenticado) · **Inscrito** (inscrito en el curso o gestor) · **Instructor** (rol instructor o admin) · **Gestor** (instructor dueño del curso o admin) · **Admin**

| Dominio | Método y ruta | Acceso |
|---|---|---|
| auth | `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` | Público |
| auth | `GET /api/me` (devuelve `user: null` sin sesión) | Público |
| auth | `PUT /api/me` (nombre y contraseña) | Sesión |
| courses | `GET /api/courses?q=&category=` · `GET /api/categories` | Público |
| courses | `GET /api/instructor/courses` · `POST /api/courses` | Instructor |
| courses | `PUT /api/courses/:id` · `DELETE /api/courses/:id` | Gestor |
| learning | `GET /api/courses/:id` (ficha + temario + progreso) | Público (borrador: Gestor) |
| learning | `POST /api/courses/:id/enroll` · `DELETE /api/courses/:id/enroll` · `GET /api/my/courses` | Sesión |
| learning | `GET /api/lessons/:id` · `POST /api/lessons/:id/complete` · `POST /api/lessons/:id/quiz` | Inscrito |
| learning | `GET /api/instructor/courses/:id/students` | Gestor |
| content | `GET /api/instructor/courses/:id/full` | Gestor |
| content | `POST /api/courses/:id/modules` · `PUT/DELETE /api/modules/:id` · `POST /api/modules/:id/move` | Gestor |
| content | `POST /api/modules/:id/lessons` · `PUT/DELETE /api/lessons/:id` · `POST /api/lessons/:id/move` | Gestor |
| responsibilities | `GET /api/courses/:id/responsibilities` | Inscrito |
| responsibilities | `POST /api/responsibilities/:id/submit` | Inscrito y contenido terminado |
| responsibilities | `POST /api/courses/:id/responsibilities` · `PUT/DELETE /api/responsibilities/:id` · `POST …/move` | Gestor |
| responsibilities | `GET /api/instructor/submissions?status=&course=` | Instructor |
| responsibilities | `POST /api/submissions/:id/review` | Gestor |
| certificates | `GET /api/certificates/:code` | Público |
| discussions | `GET/POST /api/courses/:id/discussions` | Inscrito |
| discussions | `DELETE /api/discussions/:id` | Autor o Gestor |
| admin | `GET /api/admin/users` · `GET /api/admin/stats` · `PUT /api/admin/users/:id` | Admin |

## Estrategia de pruebas

| Capa | Herramienta | Qué cubre |
|---|---|---|
| `tests/unit` | `node:test` | Validadores, router, migrador, markdown (XSS), reglas con repositorios falsos |
| `tests/integration` | `node:test` + HTTP real + SQLite en memoria | Cada endpoint: casos felices, errores y permisos |
| `tests/architecture` | `node:test` leyendo el código fuente | Capas, importaciones, convenciones |
| `tests/e2e` | `node:test` + HTTP | El flujo de negocio completo con los datos demo |

Cada archivo de test levanta su propia app (`startTestApp`) con una base en memoria. No hay estado compartido entre archivos y los tests corren en paralelo.

## Frontend

```
public/js/main.js         ROUTES: [regex del hash, vista]
public/js/core/
  api.js                  fetch + manejo de errores
  html.js                 esc(): escapado obligatorio
  icons.js                icon(nombre, tamaño): íconos SVG de trazo (no se usan emojis)
  markdown.js             md() y videoEmbed(): puros y seguros
  dom.js                  $app, qs/qsa, toast, modal, formData
  format.js               fechas, etiquetas, progressBar, statusBadge
  session.js              session.user, renderNav, requireLogin
public/js/views/          una vista por archivo
```

Las vistas generan HTML con template strings y luego enlazan los eventos (`onclick`, `onsubmit`) sobre los elementos recién pintados.
