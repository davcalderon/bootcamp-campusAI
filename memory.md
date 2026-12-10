# memory.md: memoria compartida del equipo

> Este archivo es la **memoria del equipo** (somos 3). Sirve para cualquier persona y para cualquier agente: Claude Code, Codex, Kiro u otro.
> Las **reglas** del repo están en [`CLAUDE.md`](CLAUDE.md), que es la fuente de verdad. Aquí guardamos **cómo trabajamos juntos** y **lo que vamos aprendiendo**.

---

## 1. Cómo usar este archivo

**Si eres una persona:** léelo antes de empezar una tarea. Si descubres algo que le habría ahorrado una hora a un compañero, agrégalo a la [Bitácora](#5-bitácora-del-equipo).

**Si eres un agente (Claude, Codex, Kiro…):**
1. Antes de trabajar, lee `CLAUDE.md` (reglas) y este archivo (contexto del equipo).
2. Antes de proponer algo, revisa la Bitácora: puede que ya se haya decidido o resuelto.
3. Si en la sesión aparece una **decisión**, un **bug resuelto con su causa** o un **gotcha** útil para el equipo, propón agregar una fila a la Bitácora. No guardes la salida de comandos ni detalles de una sola sesión.

**Cómo llega cada herramienta a este archivo:**

| Herramienta | Qué archivo lee sola | Cómo llega aquí |
|---|---|---|
| Claude Code | `CLAUDE.md` | `CLAUDE.md` enlaza a este archivo |
| Codex | `AGENTS.md` | `AGENTS.md` apunta a `CLAUDE.md` y a este archivo |
| Kiro | `.kiro/steering/*.md` | `.kiro/steering/campusia.md` apunta aquí |
| Otra | depende | Pídele: "lee CLAUDE.md y memory.md antes de empezar" |

---

## 2. El proyecto en 1 minuto

**CampusIA** es una plataforma de cursos en línea "en producción". El estudiante se inscribe, completa lecciones y quizzes (se aprueban con 70 % o más) y desbloquea **responsabilidades** que revisa un instructor. Cuando se las aprueban todas, recibe un **certificado**. Hay tres roles: `student`, `instructor` y `admin`.

- **Stack:** Node.js ≥ 22.13, SQLite (`node:sqlite`) y un frontend sin build. **Cero dependencias npm**; la única excepción es Playwright en la Tarea 5.
- **Capas:** `router` (HTTP) → `service` (reglas) → `repository` (SQL). Los dominios están en `src/domains/<dominio>/` y ninguno importa a otro: se conectan en `src/app.js`.

| Comando | Para qué |
|---|---|
| `npm test` | Toda la suite (~170 tests, ~3 s) |
| `npm start` | Corre los tests y, **solo si pasan**, levanta http://localhost:3000 |
| `npm run test:arch` | Solo los tests de arquitectura (rápido, úsalo seguido) |
| `npm run db:reset` | Vuelve a los datos demo |

Usuarios demo: `estudiante@campusia.local` / `Estudiante123!`, `instructor@campusia.local` / `Instructor123!`, `admin@campusia.local` / `Admin123!`.

**Reglas que más se rompen** (el detalle está en `CLAUDE.md`):
- TDD siempre: primero un test que **falle por la razón correcta**, después el código.
- Nunca se edita una migración existente: se crea `00N_algo.sql`.
- Nunca se desactiva ni se "relaja" un test para ponerlo en verde.
- Nada de SQL fuera de `repository.js`, nada de `console.log` en `src/` y nada de emojis en `public/`.

---

## 3. Cómo trabajamos los 3

### Flujo de cada tarea
```
main ──●───────────────────────●──  versión oficial (no se trabaja directo aquí)
        \                     /
         ●──●──●─────────────●     tarea/1-incidente-quiz
         commits   push → PR → review → merge
```
1. `git checkout main` y `git pull`: partes de lo último.
2. `git checkout -b tarea/N-descripcion`: tu rama.
3. Trabajas con TDD y haces commits pequeños con mensajes claros.
4. `npm test` en verde.
5. `git push -u origin tarea/N-descripcion` y abres el **PR** en GitHub.
6. **Otra persona del equipo revisa** antes de hacer merge. Nadie aprueba su propio PR.
7. Después del merge, todos hacen `git checkout main` y `git pull`.

### Qué lleva cada PR (lo pide el README y se evalúa)
- Qué cambiaste y **por qué**.
- Los tests que agregaste o modificaste y **por qué fallaban antes** (pega la salida en rojo y luego en verde).
- Las skills, hooks o herramientas que usaste o creaste.
- Una captura o evidencia de la funcionalidad.

### Nombres de rama
`tarea/1-incidente-quiz`, `tarea/2-harness`, `tarea/3-resenas`, `tarea/4-progresion-secuencial`, `tarea/5-e2e-playwright`. Para mantenimiento o documentación: `chore/...`.

### Quién hace qué
| Tarea | Responsable | Revisa | Estado |
|---|---|---|---|
| T1: incidente en quizzes | Alejandro | David (aprobado) | ✅ unida (PR #1) |
| T2: harness (skills, hooks) | David | | en revisión: PR #3 (se une después del #2) |
| Extra: sesión al recargar | Alejandro | David (aprobado) | en revisión: PR #4 (se une después del #3) |
| T3: reseñas | David | | en curso: `tarea/3-resenas` |
| T4: progresión secuencial | Alejandro | | en curso |
| T5: E2E con Playwright | Santi | | en curso |

### Orden y choques
- El orden recomendado es T1 → T2 → T3 / T4 → T5. Cada tarea se apoya en la anterior.
- T2 crea skills y hooks en `.claude/`. Quien use Codex o Kiro puede leer esas skills como documentación normal (son archivos `.md`).

### Reglas para trabajar en paralelo (T3, T4 y T5 el mismo día)
| Recurso compartido | Regla |
|---|---|
| Número de migración | **`002_resenas.sql` es de la T3.** T4 y T5 no necesitan migraciones; si alguien necesita una, usa `003` y lo anota aquí |
| `public/js/views/course.js` | T3 solo agrega un `<div id="reviews">` al final de la columna izquierda y una llamada a `mountReviews` (todo lo demás vive en `views/course-reviews.js`). T4 cambia el **temario** y `firstPendingLesson`. No reformatear el archivo entero |
| `public/js/views/learn.js` | Es de la **T4** (barra lateral, "Siguiente ›"). Si la T5 necesita mejorar la accesibilidad ahí, se coordina con Alejandro o se hace después del merge de la T4 |
| `src/app.js` | La T3 registra el dominio `reviews`. La T4 no debería necesitar cambios (la regla vive en `learning`, que ya recibe `progressService`) |
| `public/js/core/icons.js` | Solo la T3 lo toca (agrega `star`). `lock` ya existe |
| `GET /api/courses/:id` | T3 agrega `course.rating_average` y `course.rating_count` (en `courses/repository.js`). T4 agrega `locked` en cada módulo (en `learning/service.js`). Son campos distintos |
| Tests de la T5 | Con la T4, el estudiante demo tiene bloqueados los módulos 3 y 4: los specs de lección y quiz deben usar los **módulos 1 o 2**. El formulario de reseñas usa `<label for>` y `<fieldset><legend>`, así que se localiza con `getByLabel` |
| Ritmo | Commits chicos. Cada ~1 h: `git fetch` y `git merge origin/main` en tu rama. Orden de merge al final: **T3 → T4 → T5** |

---

## 4. Gotchas conocidos

- **`npm start` no arranca** cuando falla un test. No es un error del servidor: corre `npm test` y lee el primer `✖`.
- **"La migración … fue modificada después de aplicarse"**: alguien editó un `.sql` existente. Revierte ese cambio y crea una migración nueva.
- **Tarea 5:** los specs de Playwright se llaman `*.spec.js`, nunca `*.test.js`. Si no, el runner de Node intenta correrlos.
- **Windows / PowerShell 5.1:** no existe `&&`. Usa `;` o corre los comandos uno por uno. `npm run db:reset; npm start` funciona.
- **Puerto 3000 ocupado:** en PowerShell, `$env:PORT=3001; npm start`.

---

## 5. Bitácora del equipo

Aquí va lo que el próximo compañero (o agente) necesita saber. Pocas filas y útiles: mejor 5 buenas que 50 de relleno.

### Decisiones
| Fecha | Quién | Decisión | Por qué |
|---|---|---|---|
| 2026-12-10 | David | Memoria del equipo en `memory.md`, independiente de la herramienta | Usamos Claude, Codex y Kiro; un archivo en el repo lo leen todos sin instalar nada |
| 2026-12-10 | Equipo | Los skills viven en `.claude/skills/<nombre>/SKILL.md` (con frontmatter `name` y `description`) | Es donde Claude Code los detecta solo; Codex y Kiro los leen como `.md` normales vía `AGENTS.md` y `.kiro/steering/`. El de Santi pasa a `bugfix-tdd` en la T2 |
| 2026-12-10 | David | Hooks de Claude Code escritos en Node, con tests en `tests/unit/hooks.test.js` | Funcionan igual en Windows, Mac y Linux, y la T2 exige TDD también para el tooling. Codex y Kiro no los ejecutan: corran `npm run test:arch` a mano |
| 2026-12-10 | David | Engram queda para después | Ninguna tarea lo exige y suma instalación en 3 PCs; lo retomamos cuando estemos cómodos con git y PRs |

### Descubrimientos
| Fecha | Quién | Qué descubrimos | Dónde |
|---|---|---|---|
| 2026-12-10 | David | Desde PowerShell 5.1, el texto que se le pasa a `node` por tubería (`"..." \| node script.js`) puede llegar con BOM y romper `JSON.parse`. Los hooks lo toleran; los hooks reales los ejecuta Claude Code vía bash, donde no pasa | `.claude/hooks/` |
| 2026-12-10 | David | `v.integer()` de `core/validation.js` **no lanza error**: devuelve `fallback` o acota al rango. Para "si no es entero de 1 a 5 → 400" (T3) hay que validar estricto en `schemas.js` | `src/core/validation.js` |

---

## 6. Próximo paso (opcional): Engram

**Qué es:** [Engram](https://github.com/Gentleman-Programming/engram) es una "libreta de memoria" para agentes. El agente guarda (`mem_save`) y busca (`mem_search`) recuerdos que sobreviven entre sesiones, en una base local (`~/.engram/engram.db`). Funciona con Claude Code, Codex, Kiro y otros.

**Por qué no aún:** hay que instalarlo en cada PC (en Windows: el binario `engram.exe` y además `jq`), configurarlo por herramienta y acordarse de sincronizar. Este archivo ya cubre lo esencial.

**Referencia para cuando lo activemos:**
| Paso | Comando |
|---|---|
| Configurar el agente | `engram setup claude-code`, `engram setup codex` o `engram setup kiro` |
| Mismo nombre de proyecto para todos | `.engram/config.json` con `{ "project_name": "campusia" }` |
| Exportar mis memorias al repo (antes de hacer push) | `engram sync` y commit de `.engram/chunks/` y `.engram/manifest.json` |
| Importar las de los demás (después de hacer pull) | `engram sync --import` |
| No subir nunca | `.engram/engram.db*` (agregarlo a `.gitignore`) |

Antes de commitear chunks, revisa que no tengan secretos: lo que entra a git queda en el historial.
