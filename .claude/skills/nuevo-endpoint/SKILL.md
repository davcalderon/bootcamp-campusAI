---
name: nuevo-endpoint
description: Agregar un endpoint nuevo a la API de CampusIA (GET/POST/PUT/DELETE en /api/...) o un dominio nuevo completo (por ejemplo reseñas), con TDD y respetando router → service → repository. Úsalo cuando la tarea pida "agregar una ruta", "exponer en la API", "crear un dominio" o una funcionalidad que necesite backend.
---

# Skill: nuevo endpoint (o dominio) con TDD

Sigue los pasos **en orden**. Cada uno nombra el archivo real que tocas. El test de arquitectura (`npm run test:arch`) hace cumplir casi todo esto, y el hook PostToolUse lo corre solo tras cada edición en `src/` o `tests/`.

## 0. Diseña antes de escribir
- ¿Qué **dominio** es? Si ninguno encaja, crea `src/domains/<nuevo>/` con `service.js` y `repository.js` (obligatorios) y además `router.js`, `schemas.js` y `helpers.js` si hacen falta. **No se permiten otros archivos.**
- ¿Necesita datos de **otro** dominio (por ejemplo, "¿terminó el curso?")? **No lo importes.** Recibe el servicio por constructor desde `src/app.js`. Mira cómo `ResponsibilityService` recibe `{ courseService, progressService, certificateService }`.
- ¿Cambia el esquema? Primero usa el skill **`nueva-migracion`**.

## 1. Rojo: test de integración
Archivo `tests/integration/<dominio>.test.js`. **Es obligatorio** para todo dominio con `router.js`: el test de arquitectura falla si no existe.

```js
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { completeContent, createCourse, createUser, enroll, question } from '../helpers/factories.js';
import { startTestApp } from '../helpers/test-app.js';

describe('<dominio>', () => {
  let app, instructor;
  before(async () => { app = await startTestApp(); instructor = await createUser(app, { role: 'instructor' }); });
  after(() => app.close());

  it('el estudiante inscrito … (camino feliz)', async () => {
    const { courseId } = await createCourse(instructor, { lessons: 1 });
    const student = await createUser(app);
    await enroll(student, courseId);
    const res = await student.post(`/api/courses/${courseId}/...`, { /* body */ });
    assert.equal(res.status, 201);
  });
});
```

Helpers reales:
- `startTestApp()` levanta la app aislada con DB en memoria.
- `app.client()` es un cliente **sin sesión** (para el caso 401).
- `app.loginAs('student' | 'instructor' | 'admin')` entra con los usuarios demo.
- `createUser(app, { role })` crea un usuario **nuevo**. Úsalo para "recurso ajeno" y para tests independientes.
- `createCourse(instructor, { lessons, quizzes, responsibilities, published })` devuelve `{ courseId, moduleId, lessonIds, quizIds, responsibilityIds }`.
- `enroll(student, courseId)`, `completeContent(student, courseId, answerKey)` y `question(indiceCorrecto)`.
- Un cliente expone `get/post/put/delete(url, body)` → `{ status, body }`.

### Matriz mínima (CLAUDE.md), un `it` por caso
| Caso | Esperado |
|---|---|
| Camino feliz | 200, o **201** al crear |
| Sin sesión (`app.client()`) | 401 |
| Rol incorrecto | 403 |
| Recurso ajeno (otro instructor u otro estudiante) | 403 |
| Inexistente (`/api/.../999999`) | 404 |
| Curso no publicado, para quien no lo gestiona | **404**, no 403 |
| Id inválido (`/api/.../abc`) | 400 |
| Cada validación de entrada (vacío, fuera de rango, tipo incorrecto, muy largo) | 400 |

**Casos que no aplican:** en un endpoint **público** (por ejemplo `GET /api/courses/:id/reviews`), 401 y 403 no existen. Pruébalo **sin sesión** (200) y deja escrito en el test o en el PR por qué faltan esas filas, para que nadie piense que se olvidaron. Lo que sí aplica siempre: curso no publicado → 404 (usa `getVisibleCourse(user, id)`, que acepta `user` null).

**Crear o actualizar con el mismo `PUT`** (como `PUT /api/courses/:id/reviews/me`): el servicio devuelve `{ created, item }` y el router hace `ctx.status = created ? 201 : 200`. Testea las dos llamadas seguidas (201 y luego 200) y que el conteo **no** se duplique; respáldalo con un `UNIQUE` en la migración.

**Datos de otros usuarios:** si la respuesta lista cosas de varios usuarios, devuelve el nombre (`u.name AS author`) y nunca `email` ni `user_id`. Agrega un test con `assert.doesNotMatch(JSON.stringify(body), /@/)`.

Corre el archivo y **confirma que falla por la razón correcta** (por ejemplo, 404 de "ruta inexistente"):
`node --disable-warning=ExperimentalWarning --test tests/integration/<dominio>.test.js`

## 2. `schemas.js`: validar y normalizar la entrada
Solo puede importar `core/errors.js` y `core/validation.js`. Funciones disponibles: `v.text(value, { field, min, max, required })`, `v.integer(value, { min, max, fallback })`, `v.id(value, field)`, `v.optionalUrl(value, field)`, `v.email(value)` y `v.oneOf(value, allowed, fallback)`.

⚠️ `v.integer` **no lanza error**: si el valor no es número devuelve `fallback`, y si se sale del rango lo **acota**. Cuando la regla diga "debe ser un entero entre 1 y 5 (si no: 400)", valida estricto y lanza `ValidationError`:
```js
if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) throw new ValidationError('La calificación debe ser un entero de 1 a 5');
```
Modelo a seguir: `src/domains/responsibilities/schemas.js`.

## 3. `repository.js`: el SQL
- Solo puede importar `database/connection.js` (`transaction` si escribes en varias tablas).
- Siempre `this.db.prepare('... WHERE id = ?').get(id)`, con parámetros `?`. **Nunca** interpoles valores del usuario.
- Sin reglas de negocio: solo consulta y devuelve.
- Nunca selecciones `password_hash` ni el correo de otros usuarios para devolverlos.

## 4. `service.js`: reglas y permisos
- Solo puede importar `core/errors.js`, `core/validation.js`, `./schemas.js`, `./helpers.js` y `node:*`.
- **No conoce HTTP**: nada de `ctx`, `req`, `res`, `status` ni cookies. Lanza `ValidationError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404) o `ConflictError` (409).
- Autorización sobre recursos con los métodos existentes de `courseService`: `getVisibleCourse(user, id)` (404 si no está publicado y no lo gestiona), `getCourse(id)`, `assertCanAccess(user, course)` (inscrito o gestor), `assertCanManage(user, course)` (instructor dueño o admin) y `canManage(user, course)`. **No dupliques esa lógica.**

## 5. `router.js`: solo el cableado HTTP
```js
import { requireRole, requireUser } from '../../core/guards.js';

export function registerXRoutes(router, { xService }) {
  router.get('/api/courses/:id/x', (ctx) => xService.list(ctx.user, ctx.params.id));
  router.post('/api/courses/:id/x', (ctx) => {
    ctx.status = 201;
    return xService.create(requireUser(ctx.user), ctx.params.id, ctx.body);
  });
}
```
- Autenticación (¿hay sesión?, ¿qué rol?) con `requireUser` / `requireRole(ctx.user, 'instructor', 'admin')`. La autorización sobre el recurso va en el servicio.
- Sin lógica. Rutas siempre bajo `/api/`. Si registras dos veces la misma ruta, el Router falla al arrancar.

## 6. `src/app.js`: conectar
- Importa `XRepository`, `XService` y `registerXRoutes`.
- Agrega `xService: new XService(new XRepository(db), { courseService, progressService })` dentro de `services`, respetando el orden de dependencias.
- Llama `registerXRoutes(router, services)`.

## 7. Frontend (si aplica)
- `api('POST', '/api/...', body)` desde la vista, con `try { … } catch (err) { toast(err.message, 'error'); }`.
- Todo dato del servidor o del usuario que vaya a `innerHTML` pasa por `esc()` (`js/core/html.js`).
- Íconos con `icon('nombre', tamaño)` de `js/core/icons.js` (si falta, agrégalo ahí). **Nada de emojis**: el test de arquitectura lo revisa.
- Colores solo con variables CSS de `:root` en `public/styles.css`.

**Para no chocar con otra rama:** si una vista ya la está editando otra persona (por ejemplo `course.js`), pon tu sección en un archivo nuevo (como `views/course-reviews.js`, que exporta `mountReviews(root, opts)`) y en la vista original agrega solo un contenedor `<div id="...">` y una llamada. Los formularios deben ser accesibles: `<label for>` + `id` en cada campo y `<fieldset><legend>` en los grupos de radios, porque los tests de Playwright (T5) localizan por label.

## 8. Cierre
- `npm test` completo en verde y `npm start` levanta. Prueba a mano en el navegador con cada rol.
- Prueba contra el servidor real **sin tocar `data/`**: arráncalo con una base aparte, por ejemplo `DB_PATH=<carpeta temporal>/prueba.db PORT=3100 node src/server.js` (en PowerShell: `$env:DB_PATH='...'; $env:PORT=3100; npm run serve`). Para completar quizzes en una prueba de humo, pide la clave como admin (`GET /api/lessons/:id`, que sí incluye `correct_index` para quien gestiona el curso).
- Ningún archivo de `src/` supera 300 líneas.
- PR: qué y por qué, los tests que fallaban antes y la evidencia. Si el skill te faltó en algo, **mejóralo** en el mismo PR.
