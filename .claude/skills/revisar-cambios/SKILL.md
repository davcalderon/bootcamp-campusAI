---
name: revisar-cambios
description: >-
  Revisar los cambios locales o un PR de CampusIA antes de entregar, hacer push,
  abrir o aprobar un PR. Úsalo para "revisa mi rama", "listo para PR" o
  "revisa el PR de X". Solo lee, verifica y reporta: comprueba las reglas de
  CLAUDE.md, la evidencia de entrega del README y lo que pueden pasar por alto
  los tests y hooks.
---
# Skill: revisar cambios antes del PR

Lee `CLAUDE.md` para las reglas, `README.md` §4 para la definición de terminado, `memory.md` para el flujo del equipo y `docs/tareas/` para los criterios de la tarea. Solo inspecciona, ejecuta las verificaciones de la revisión y reporta: no edites, prepares cambios, hagas commit, cambies de rama ni actualices referencias.

## 1. Fija el alcance

- Empieza con `git status --short`. Anota la rama base y la revisión que se entrega. Para un PR existente usa su base real y su revisión o SHA; no asumas que son `main` y `HEAD`. Para una rama local usa la base acordada para la tarea (`main` en el flujo habitual) y `HEAD`.
- Obtén el punto común con `git merge-base '<base>' '<revisión>'`. Sustituye los marcadores por referencias reales en cada comando. Si falta una referencia o no se puede confirmar que es la correcta, marca el alcance como **Pendiente** y limita los hallazgos a lo que sí revisaste.
- **PR:** usa `git diff --find-renames '<punto-común>' '<revisión>' --` para revisar lo que se entrega. Agrega `--name-status` a `git diff` si necesitas listar primero los archivos.
- **Cambios locales:** usa `git diff --find-renames '<punto-común>' --` para comparar el estado actual de los archivos rastreados con el punto común. Revisa también `git diff --cached --` y `git diff --` para distinguir lo preparado de lo no preparado, incluso si se contrarrestan. Lista los archivos nuevos con `git ls-files --others --exclude-standard` y léelos por separado: no salen en esos diffs.
- Conserva ese mismo alcance para todos los filtros del paso 3. Si aparecen archivos ajenos a la tarea, señálalos; si cambia el comportamiento en `src/` sin cambios en tests, pide evidencia de regresión y decide si falta un requisito. Para un PR no mezcles los cambios locales con el diff que se entrega.

## 2. Verifica la suite completa

- Ejecuta `npm test` si el árbol de trabajo corresponde al alcance revisado. Para un PR que no coincide con el árbol local, usa el resultado de CI de la revisión exacta, si está disponible; si no, marca **Pendiente**. No atribuyas a un PR el resultado de otro checkout.
- Si falla, registra la primera falla relevante y sigue con las comprobaciones que puedas hacer. Si el runner informa tests saltados o pendientes de implementación, comprueba cuáles son. El hook `run-arch-tests.js` ejecuta solo `test:arch` tras editar `src/` o `tests/`; no sustituye la suite completa.
- Para verificar el arranque, pide o consulta la evidencia de `npm start`. La revisión no deja un servidor corriendo ni usa `npm run db:reset`.

## 3. Revisa cambios que la suite puede pasar por alto

En los comandos del paso 1 puedes añadir `-G'patrón'` antes de las referencias y rutas después de `--`. Usa comillas simples y un comando por línea (también en PowerShell 5.1). Una coincidencia solo orienta: lee las líneas añadidas, las eliminadas y el contexto; revisa los archivos nuevos por separado.

- Para tests: `-G'(skip|todo|only)'`.
- Para SQL: `-G'\$\{'` localiza interpolaciones, no concatenaciones.
- Para campos sensibles: `-G'(password_hash|correct_index|explanation)'`.

| Qué | Qué verificar |
|---|---|
| Migraciones | Usa `--name-status --find-renames` con `src/database/migrations/`. Solo se admiten migraciones nuevas. Editar, borrar, renombrar o reemplazar una existente bloquea la entrega, aunque la suite corra sobre una base vacía. |
| Cobertura y arquitectura | Lee el diff de `tests/`, incluido `tests/architecture/`, y los cambios en los scripts que seleccionan qué se ejecuta. Bloquea pérdida de cobertura o controles debilitados, incluso si no se quitó ningún `assert`. Un test movido no es una falla si sigue ejecutándose y conserva la cobertura; si cambió una regla de producto, verifica el reemplazo y su explicación en el PR. |
| Tests desactivados | Revisa `tests/` y los specs de navegador. Confirma si hay `.skip`, `.todo`, `.only` u opciones equivalentes que impiden ejecutar pruebas; una palabra en un título, una coincidencia eliminada o un uso ajeno al runner no bloquea. |
| SQL | Revisa los repositorios, incluidas las concatenaciones. Los valores del usuario van como parámetros; una constante SQL controlada por el código puede interpolarse. |
| HTML y URLs | Revisa en `public/js/` de dónde salen los datos que llegan a `innerHTML`, incluso a través de variables o helpers. Los datos externos deben escaparse con `esc()` o pasar por un helper adecuado como `md()`. El SVG generado por `icon()` no necesita `esc()`. Los enlaces externos deben validar el esquema `http(s)` además de escapar el atributo. |
| Campos sensibles | Sigue el dato hasta la respuesta, incluyendo objetos propagados con `...`. `password_hash` nunca se devuelve; `correct_index` y `explanation` solo se muestran a quien gestiona el curso o, para el estudiante, en el resultado de un intento enviado. |
| Validación | Si el criterio exige un 400 ante un entero inválido, revisa los usos nuevos de `v.integer()` (`src/core/validation.js`): devuelve un valor por defecto o acota, así que hace falta una validación estricta. |
| Dependencias | Revisa `package.json` y `package-lock.json`. Bloquea dependencias no solicitadas; Playwright está previsto para T5. Cambiar un script no equivale a agregar una dependencia. |
| Skills nuevas | Revisa nombre y descripción de activación en `.claude/skills/<nombre>/SKILL.md`, el registro en `CLAUDE.md` y, si corresponde, los listados de `AGENTS.md` y `.kiro/steering/campusia.md`. Un nombre en esos archivos no demuestra que la herramienta cargue la skill. |

## 4. Comprueba la entrega del README

- El PR o resumen explica **qué cambió y por qué**, qué tests se agregaron o cambiaron y por qué fallaban antes, qué skills, hooks o herramientas se usaron o crearon, y adjunta una captura u otra evidencia de la funcionalidad.
- Para cambios de comportamiento, pide evidencia del **rojo por la razón esperada** y del **verde después del cambio**. Una suite verde en la revisión demuestra el resultado actual, no que hubo TDD.
- Comprueba la evidencia de que `npm start` arrancó sin errores y de la prueba manual en navegador con el rol correspondiente cuando hay funcionalidad de usuario. Si una comprobación no aplica al tipo de cambio, indica por qué.
- Revisa los criterios y evidencias específicos de la tarea. En T2, `docs/tareas/T2-harness.md` pide transcripción o captura del hook de protección bloqueando, del hook de arquitectura reportando un error y de una skill en uso. El equipo requiere una revisión por otra persona antes del merge; nadie aprueba su propio PR.

## 5. Informa el resultado

Indica base, revisión, si se incluyeron cambios locales y resultado de `npm test`. Para cada hallazgo usa `regla | OK / Falla / Aviso / Pendiente | archivo:línea o evidencia | acción sugerida`.

- **Falla:** incumplimiento confirmado; la entrega está bloqueada.
- **Pendiente:** falta acceso o evidencia para verificar un requisito aplicable; la entrega todavía no está lista.
- **Aviso:** observación que no bloquea. **OK:** requisito verificado.

Da «listo para PR» solo si la suite está en verde para el alcance revisado y no quedan fallas ni pendientes obligatorios. Si la revisión enseñó algo reutilizable, propón una fila en la Bitácora de `memory.md`.
