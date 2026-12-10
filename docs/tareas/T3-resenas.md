# Tarea 3: Reseñas y calificaciones de cursos

**Tipo:** Feature · **Practicas:** dominio nuevo de punta a punta con TDD, **usando las skills de la Tarea 2**

## Historia de usuario
> Como **estudiante que terminó un curso**, quiero **calificarlo de 1 a 5 estrellas y dejar un comentario**, para ayudar a otros a elegir.
> Como **visitante del catálogo**, quiero ver la **calificación promedio** de cada curso.

## Especificación

### Base de datos
Nueva migración `src/database/migrations/002_resenas.sql` con la tabla `reviews`:
- `id`, `course_id` (FK → courses, `ON DELETE CASCADE`), `user_id` (FK → users, `ON DELETE CASCADE`)
- `rating` entero con `CHECK` entre 1 y 5, `comment` texto (por defecto vacío)
- `created_at`, `updated_at`
- **una reseña por usuario y curso** (`UNIQUE`) + índice por `course_id`

### API (nuevo dominio `src/domains/reviews/`)
| Método | Ruta | Quién | Respuesta |
|---|---|---|---|
| `GET` | `/api/courses/:id/reviews` | Cualquiera (curso publicado) | `{ average, count, items: [...] }` |
| `PUT` | `/api/courses/:id/reviews/me` | Estudiante elegible | Crea (**201**) o actualiza (**200**) su reseña |
| `DELETE` | `/api/courses/:id/reviews/me` | Autor | Borra su reseña |
| `DELETE` | `/api/reviews/:id` | Instructor del curso o admin | Moderación |

- `average`: promedio con **1 decimal** (por ejemplo `4.3`), o `null` si no hay reseñas.
- `items`: más recientes primero; cada uno con `id`, `rating`, `comment`, `author` (nombre), `created_at`, `updated_at` y `mine` (si es del usuario actual).
- **Nunca** expongas el correo de quien reseña.

### Reglas de negocio
- Solo puede reseñar quien está **inscrito y terminó el 100 % del contenido**. Si no: **403** con el mensaje "Completa el curso para calificarlo".
- El instructor de un curso **no** puede reseñar su propio curso (403).
- `rating` debe ser un **entero** entre 1 y 5 (si no: 400); `comment` tiene como máximo 1000 caracteres.
- Repetir `PUT` actualiza la reseña existente: no crea duplicados.
- Curso inexistente o no publicado: 404 (igual que en el resto de la API).

### Catálogo
`GET /api/courses` y `GET /api/courses/:id` incluyen `rating_average` y `rating_count`.

### Interfaz
- Tarjetas del catálogo: promedio y cantidad (por ejemplo "4,3 (12 reseñas)") junto a un ícono de estrella, u "Sin reseñas". Agrega el ícono `star` a `public/js/core/icons.js` (nada de emojis).
- Ficha del curso: sección **Reseñas** con promedio, lista y, si el usuario es elegible, un formulario (estrellas + comentario) para crear o editar la suya.
- Todo texto de usuario pasa por `esc()`.

## Criterios de aceptación
- [ ] Empezaste por los tests (`tests/integration/reviews.test.js`; el test de arquitectura lo exige) y cubren la matriz: feliz, 401, 403 (no terminó / instructor propio / moderación ajena), 404, 400 (rating 0, 6, 3.5, "cinco"; comentario de 1001 caracteres), actualización sin duplicados y cálculo del promedio con redondeo.
- [ ] La migración es nueva: **no** tocaste `001`.
- [ ] La arquitectura se respeta (`npm run test:arch` en verde).
- [ ] Probaste a mano el flujo como estudiante (terminar un curso y reseñar), como visitante (ver el promedio) y como instructor (moderar).
- [ ] `npm start` arranca y `npm test` está en verde.

## Pistas
- Usa tu skill `nuevo-endpoint` (o la que hayas creado). Si en el camino descubres algo que le faltaba a la skill, **mejórala**: ese es el objetivo.
- ¿Cómo sabe el servicio de reseñas si el estudiante terminó el curso? Mira qué servicios recibe `ResponsibilityService` en `src/app.js`: se resuelve igual, por **inyección**.
- Las estadísticas del catálogo salen de una consulta en `courses/repository.js`.
