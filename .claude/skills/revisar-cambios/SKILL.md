---
name: revisar-cambios
description: Revisar la rama de CampusIA antes de abrir o aprobar un PR. Úsalo cuando alguien diga "revisa mi rama", "listo para PR" o "revisa el PR de X", y siempre antes de `git push`, sobre todo con Codex o Kiro, que no ejecutan los hooks de `.claude/`. Solo lee y reporta. Comprueba lo que `npm test` y los hooks no ven: migraciones renombradas o borradas, tests debilitados, SQL interpolado, HTML sin `esc()`, dependencias nuevas y skills sin registrar.
---
# Skill: revisar cambios antes del PR

Solo lee y reporta. No corrige: un arreglo exige un test en rojo antes (`CLAUDE.md`, flujo TDD). Para arreglar usa `bugfix-tdd`, `nueva-migracion` o `nuevo-endpoint`. Las reglas de arquitectura no se repiten aquí: las ejecuta `npm test`.

**Cómo escribir los comandos:** solo `git` y `npm`, con comillas simples y un comando por línea. PowerShell 5.1 no tiene `&&`, y `grep` o `Select-String` no existen en todos los sistemas. `git diff --name-only -G'patrón'` lista los archivos del diff cuyo cambio contiene el patrón. Es una pista, no una prueba: abre cada archivo y lee solo las líneas `+`.

## 1. Alcance
1. `git status --short`. Si hay cambios sin commit, haz commit antes: `main...HEAD` no los ve.
2. `git diff --name-status main...HEAD`. Si `main` local está viejo, haz `git fetch origin` y usa `origin/main`.
3. Esperado: solo archivos de la tarea. Aviso, no falla: hay cambios en `src/` sin cambios en `tests/`.

## 2. Suite completa
`npm test`. El hook `run-arch-tests.js` solo corre `test:arch` y solo tras editar `src/` o `tests/`; editar `public/` no dispara la regla de emojis. Si algo falla, reporta el primer `✖` y detén la revisión.
No uses `npm start` (no termina) ni `npm run db:reset` (borra la base local).

## 3. Lo que ningún test ni hook ve
| Qué | Comando | Es falla si |
|---|---|---|
| Migraciones | `git diff --name-status --diff-filter=MDR main...HEAD -- src/database/migrations` | Hay cualquier salida. Solo vale `A`; incluye renombres. `protect-files.js` solo ve `Edit\|Write\|MultiEdit` (`settings.json:31`), no `git mv` ni Codex/Kiro |
| Tests borrados | `git diff --name-only --diff-filter=D main...HEAD -- tests` | Hay salida |
| Aserciones quitadas | `git diff --numstat main...HEAD -- tests` | La 2.ª columna es mayor que 0 y en ese archivo se quitó un `it(` o `assert` sin reemplazo |
| Tests saltados | `git diff --name-only -G'skip\|todo\|only' main...HEAD -- tests` | Hay salida. La regla de `architecture.test.js:112` solo ve `it.skip(` y `{ skip: true`; no ve `{ skip: 'wip' }`, `it.todo(` ni `t.skip()` |
| Regla de arquitectura aflojada | `git diff --name-only main...HEAD -- tests/architecture` | Aviso: ese archivo se excluye de la regla de `.only/.skip` (línea 111). El PR debe explicar el cambio |
| SQL interpolado | `git diff --name-only -G'\$\{' main...HEAD -- 'src/domains/*/repository.js'` | En las líneas `+` se interpola un valor del usuario. Interpolar constantes del código (`${table}`, `${LIST_SQL}`) es legítimo |
| HTML sin `esc()` | `git diff -U0 main...HEAD -- public/js` | Una línea `+` pone `${...}` en `innerHTML` sin `esc()` (`public/js/core/html.js`) |
| Campos sensibles | `git diff --name-only -G'password_hash\|correct_index\|explanation' main...HEAD -- src` | Un `service.js` los devuelve sin `courseService.canManage` (caso T1, ver `bugfix-tdd`) |
| `v.integer` | `git diff --name-only -G'v\.integer' main...HEAD -- src` | La regla dice "si no es válido, 400" y no hay `throw new ValidationError`. `v.integer` no lanza (`src/core/validation.js:30`) |
| Dependencias | `git diff --name-only main...HEAD -- package.json package-lock.json` | Hay salida y la tarea no la pide (la excepción es Playwright en T5) |

## 4. Registro y PR
- Si el diff agrega una skill en `.claude/skills/`: `git grep -c 'nombre-skill' -- CLAUDE.md AGENTS.md .kiro/steering/campusia.md` debe dar 1 o más en los tres archivos. Si falta uno, Codex o Kiro no la ven.
- El PR trae lo de `memory.md`, sección "Qué lleva cada PR": qué y por qué, tests en rojo y en verde, skills y hooks usados, evidencia. Otra persona revisa; nadie aprueba su propio PR.

## 5. Informe
Tabla `regla | OK / Falla / Aviso | archivo:línea | arreglo sugerido`. Veredicto "listo para PR" solo si el paso 2 pasa y el paso 3 no tiene fallas. Si la revisión enseñó algo reutilizable, propón una fila en la Bitácora de `memory.md`.

## Errores comunes
- Dar OK solo porque `npm test` pasó: no ve migraciones renombradas, tests borrados ni SQL interpolado.
- Reportar sin `archivo:línea`.
- Corregir en vez de reportar.
- Revisar sin hacer commit: `main...HEAD` ignora lo que no está commiteado.
