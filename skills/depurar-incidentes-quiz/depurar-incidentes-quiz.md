# Skill: Depurar incidentes de quiz

> Skill del equipo CampusIA. Es un archivo `.md` legible por cualquier agente (Claude,
> Codex, Kiro) y por cualquier persona. Las reglas duras del repo están en
> [`CLAUDE.md`](../../CLAUDE.md); el contexto del equipo, en [`memory.md`](../../memory.md).

## Cuándo usar esta skill

Úsala ante un incidente reportado sobre los **quizzes** de CampusIA, sobre todo cuando el
síntoma sea uno de estos dos patrones (o se les parezca):

- **Fuga de información por rol:** un recurso devuelve campos sensibles a quien no debería
  verlos todavía (por ejemplo, la respuesta correcta de un quiz *antes* de responder).
- **Error de límite (off-by-one) en una regla de negocio:** una comparación usa `>` donde
  la regla dice "≥" (o al revés), y justo en el borde el resultado es el contrario al
  esperado (por ejemplo, 70 % debería aprobar y reprueba).

No adivines la causa: esta skill te lleva a **reproducir primero** y arreglar con el
**cambio mínimo** que respete la arquitectura, siguiendo TDD de regresión.

## Qué aprendió el equipo (incidente T1)

Dos tickets el mismo día, ambos de quizzes:

1. **Ticket #482 (Seguridad).** Al abrir un quiz, la respuesta HTTP de `GET /api/lessons/:id`
   incluía `correct_index` y `explanation` de cada pregunta **antes de responder**.
   Cualquiera aprobaba leyendo la pestaña *Red* del navegador.
   - **Causa raíz:** en `src/domains/learning/service.js`, el DTO `toQuestionDto` copiaba
     siempre `correct_index` y `explanation`, y `getLesson` lo usaba sin mirar el rol.
   - **Regla violada** (`CLAUDE.md` §"Reglas de negocio"): las respuestas correctas de un
     quiz solo se envían a quien **gestiona** el curso, o al estudiante **después** de
     responder (en el resultado del intento).

2. **Ticket #487 (Calificación).** Un 70 % (7 de 10) salía **reprobado**, contra la política
   de aprobar con "≥ 70 %".
   - **Causa raíz:** en `submitQuiz`, `const passed = score > this.passScore;` usa `>` en
     lugar de `>=`. Con `passScore = 70`, `70 > 70` es `false`.
   - **Regla violada:** "Un quiz se aprueba con puntaje **≥ `quizPassScore` (70 %)**".

## El flujo de un quiz de punta a punta

Repásalo antes de tocar nada. Las capas (`CLAUDE.md`): `router` (HTTP) → `service`
(reglas) → `repository` (SQL) → frontend sin build.

### A. Abrir el quiz (ver las preguntas, sin responder)

1. **Frontend** `public/js/views/learn.js`: hace `GET /api/lessons/:id` y pinta cada
   pregunta con sus `options`. La retroalimentación (marcar la opción correcta y mostrar la
   explicación) se pinta **después**, usando `r.results` del intento, no al abrir.
2. **Router** `src/domains/learning/router.js`:
   `GET /api/lessons/:id → learningService.getLesson(user, id)` (protegido por `requireUser`).
3. **Servicio** `src/domains/learning/service.js` → `getLesson`: resuelve la lección,
   valida acceso y devuelve `questions`. **Aquí se decide qué campos ve cada rol.**
4. **Repositorio** `src/domains/learning/repository.js` → `questions`:
   `SELECT * FROM quiz_questions ...`; trae `correct_index` y `explanation`. El repositorio
   **no** filtra por rol (eso es regla de negocio → va en el servicio).

### B. Responder el quiz (intento y calificación)

5. **Frontend**: `POST /api/lessons/:id/quiz` con `{ answers: [...] }`; usa `r.results`
   (que **sí** incluye `correct_index` y `explanation`) para la retroalimentación.
6. **Router**: `POST /api/lessons/:id/quiz → submitQuiz(user, id, body.answers)`.
7. **Servicio** `submitQuiz`: valida respuestas, calcula `score`, decide `passed`, guarda el
   intento y, si aprueba, marca la lección completada y recalcula el progreso.
8. **Repositorio**: `insertAttempt`, `markLessonCompleted`, `attemptStats`.

**Invariante clave:** `correct_index`/`explanation` solo salen por (A) a un **gestor** del
curso (instructor dueño o admin), y por (B) a cualquiera **después** de responder.

## Cómo resolver (procedimiento)

Sigue TDD de regresión (`CLAUDE.md` §"Flujo TDD"). No relajes ni borres tests existentes.

1. **Reproduce.** Identifica el endpoint y el rol del reporte. Para el rol usa
   `tests/helpers/factories.js`: `createCourse(instructor, { quizzes: [{ questions: [...] }] })`
   y `question(indiceCorrecto)`.
2. **Rojo.** Escribe primero un test de **integración** que falle por la razón correcta, con
   un nombre que describa el comportamiento (no "bug 482"). Guarda la salida en rojo.
   - Fuga por rol: comprueba que el **estudiante** al abrir el quiz **no** recibe
     `correct_index` ni `explanation`; que **instructor y admin sí**; y que tras responder
     la retroalimentación (`results`) **sigue** llegando (no romper lo que funciona).
   - Límite de aprobado: prueba **ambos lados** del borde: 7/10 (70 %) aprueba y
     6/10 (60 %) reprueba.
3. **Verde (cambio mínimo).**
   - Fuga por rol: en `getLesson`, omite `correct_index`/`explanation` salvo que el usuario
     pueda gestionar el curso (`this.courses.canManage(user, course)`). Deja `submitQuiz`
     intacto: ahí la retroalimentación es correcta.
   - Límite: cambia `score > this.passScore` por `score >= this.passScore`.
4. **Confirma.** El test nuevo pasa y **toda** la suite sigue en verde: `npm test`.
   (Windows/PowerShell: usa `;` en vez de `&&`.)
5. **PR.** Para cada ticket: causa raíz en 1–2 frases, salida del test en rojo antes y en
   verde después. Nombra la rama `tarea/1-incidente-quiz`.

## Patrones generalizables (para otros incidentes)

- **Filtrado de campos sensibles = regla de negocio → vive en `service.js`**, nunca en el
  repositorio ni en el router. El repositorio devuelve todo; el servicio decide qué expone
  según rol/estado (p. ej. "antes vs. después de responder").
- **Bugs de borde:** cuando una regla diga "al menos / como máximo / N o más", busca la
  comparación exacta (`>`, `>=`, `<`, `<=`) y **testea el valor del borde en ambos lados**.
- **No rompas lo que ya funciona:** antes de ocultar un campo en una ruta, confirma por qué
  otra ruta lo expone a propósito (aquí, `results` tras responder) y cúbrela con un test.

## Archivos que suele tocar

- `src/domains/learning/service.js` — reglas del quiz (`getLesson`, `submitQuiz`, DTO).
- `src/domains/learning/repository.js` — SQL de preguntas e intentos (no filtra por rol).
- `src/domains/learning/router.js` — rutas y guardas.
- `public/js/views/learn.js` — render del quiz y de la retroalimentación.
- `tests/integration/…` — tests de regresión; helpers en `tests/helpers/factories.js`.
- `src/config.js` — `quizPassScore` (70).
