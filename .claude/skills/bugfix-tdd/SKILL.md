---
name: bugfix-tdd
description: Corregir un bug o incidente reportado en CampusIA (ticket de soporte, comportamiento incorrecto, fuga de datos, error de cálculo o de permisos) con TDD de regresión. Úsalo cuando alguien reporte que algo "no funciona como debería", antes de tocar el código.
---

# Skill: corregir un bug con TDD de regresión

> Autor original: Santi (skill "depurar incidentes de quiz", Tarea 1), generalizado en la Tarea 2.
> Es un `.md` que pueden leer Claude, Codex, Kiro y cualquier persona. Las reglas duras están en
> `CLAUDE.md` y el contexto del equipo en `memory.md`.

**Regla de oro: no adivines la causa. Reprodúcela con un test que falle y después arréglala con el cambio mínimo.**

## Procedimiento

1. **Entiende la regla esperada.** Contrasta el reporte con `CLAUDE.md` → "Reglas de negocio" y con las pruebas existentes. Si producto cambió la regla, trátalo como un cambio de comportamiento (como la Tarea 4). Revisa la rama y los PR abiertos: si el arreglo ya existe, verifícalo en su rama en lugar de duplicarlo.
2. **Recorre el flujo afectado** antes de cambiar nada: desde `public/js/main.js` o la vista (`public/js/views/…`) hasta `router.js` → `service.js` → `repository.js`, solo si el síntoma llega al servidor. Identifica en qué capa se incumple el comportamiento esperado.
3. **Rojo: escribe el test de regresión primero.**
   - Endpoint, permisos o rol: `tests/integration/<dominio>.test.js` con `startTestApp()` y las factories de `tests/helpers/factories.js` (`createUser(app, { role })`, `createCourse(instructor, { lessons, quizzes, responsibilities })`, `enroll`, `completeContent`, `question(indiceCorrecto)`).
   - Función pura: `tests/unit/` (ver `progress-and-certificates.test.js`, que usa repos falsos).
   - Arranque o UI: comprueba un resultado visible, como la navegación que se muestra al recargar. `tests/e2e/` usa HTTP y no ejecuta el JavaScript de la SPA; para probar el arranque sin dependencias nuevas, toma `tests/unit/frontend-session.test.js` como referencia. Comprueba el flujo afectado en el navegador si está disponible.
   - **Nombre según el comportamiento**: `'el estudiante que abre un quiz no recibe la respuesta correcta'`, nunca `'bug 482'`.
   - Si existe un comportamiento relacionado que deba conservarse, comprueba que su prueba pasa desde el inicio; agrega una si falta cobertura.
   - Ejecuta solo ese archivo y **confirma que falla por la razón correcta**, no por un error de sintaxis o de import:
     `node --disable-warning=ExperimentalWarning --test --test-reporter=spec tests/unit/frontend-session.test.js` (sustituye la ruta por la de tu regresión).
   - Guarda la salida en rojo: el PR la pide.
4. **Verde: cambio mínimo.** Arregla en la capa correcta, sin "aprovechar" para refactorizar otras cosas. Reutiliza los permisos existentes (`courseService.canManage` / `assertCanManage` / `assertCanAccess` / `getVisibleCourse`) en vez de duplicarlos.
5. **Verifica el verde:** vuelve a ejecutar el archivo de la regresión y luego `npm test`. Si tu herramienta no ejecuta los hooks de Claude Code, corre `npm run test:arch` después de editar `src/` o `tests/`.
6. **PR** en la rama que corresponda según `memory.md` (`tarea/N-descripcion` para tareas numeradas, `chore/` para mantenimiento). Incluye causa raíz en 1–2 frases, test en rojo antes y en verde después, y por qué el arreglo es mínimo. Si aprendiste algo útil, agrégalo a la Bitácora de `memory.md`.

## Patrones de bugs frecuentes (y dónde mirar)

| Síntoma | Patrón | Dónde vive el arreglo |
|---|---|---|
| Un rol ve datos que no debería | **Fuga por rol**: un DTO copia campos sensibles sin mirar quién pide | `service.js`: decide qué campos expone según `canManage` o según el estado. El repositorio devuelve todo y no filtra por rol |
| Justo en el límite el resultado es al revés | **Off-by-one**: `>` donde la regla dice "≥" (o `<` por "≤") | La comparación en el servicio. Testea **los dos lados** del borde |
| 403 donde debería ser 404 (o al revés) | Orden de las verificaciones | Un curso no publicado es 404 para quien no lo gestiona (`getVisibleCourse`) |
| Un 500 en lugar de un 400 | El servicio lanza un `Error` genérico | Lanza `ValidationError` / `ForbiddenError` / `NotFoundError` / `ConflictError` de `core/errors.js` |

**Antes de ocultar un campo en una ruta**, confirma si otra ruta lo expone a propósito (por ejemplo, el resultado del intento del quiz) y protégela con un test.

## Ejemplo resuelto: incidente de quizzes (Tarea 1)

**Ticket #482 (seguridad).** Al abrir un quiz, `GET /api/lessons/:id` devolvía `correct_index` y `explanation` **antes de responder**.
- *Causa raíz:* en `src/domains/learning/service.js`, `toQuestionDto` copiaba siempre esos campos y `getLesson` lo usaba sin mirar el rol.
- *Regla:* las respuestas correctas solo se envían a quien **gestiona** el curso, o al estudiante **después** de responder (en `results` de `POST /api/lessons/:id/quiz`).
- *Tests:* el estudiante no las recibe; el instructor y el admin sí; después de responder, `results` sigue trayéndolas.
- *Arreglo:* en `getLesson`, omitir esos campos salvo si `this.courses.canManage(user, course)`. El resultado del intento conserva la retroalimentación.

**Ticket #487 (calificación).** 7/10 (70 %) salía reprobado.
- *Causa raíz:* `const passed = score > this.passScore;` (con `passScore = 70`, `70 > 70` es `false`).
- *Regla:* se aprueba con **≥ `quizPassScore`** (`src/config.js`, 70).
- *Tests:* 7/10 aprueba y 6/10 reprueba (10 × `question(0)`, respondiendo 7 o 6 ceros).
- *Arreglo:* `score >= this.passScore`.

Flujo del quiz como referencia: `public/js/views/learn.js` (abre con `GET /api/lessons/:id` y responde con `POST /api/lessons/:id/quiz`; la retroalimentación sale de `results`) → `src/domains/learning/router.js` → `service.js` (`getLesson`, `submitQuiz`) → `repository.js` (`questions`, `insertAttempt`, `markLessonCompleted`).
