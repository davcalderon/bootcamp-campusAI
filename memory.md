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
| T1: incidente en quizzes | Alejandro | David (aprobado) | en revisión: PR #1 (falta la descripción) |
| T2: harness (skills, hooks) | David | | en revisión: PR #3 (se une después del #2) |
| T3: reseñas | | | pendiente |
| T4: progresión secuencial | | | pendiente |
| T5: E2E con Playwright | | | pendiente |

### Orden y choques
- El orden recomendado es T1 → T2 → T3 / T4 → T5. Cada tarea se apoya en la anterior.
- **T3 y T4 tocan los mismos archivos** (`courses`, `learning` y las vistas del curso). Si se hacen en paralelo, avisen en el chat del equipo y hagan merge de una antes de terminar la otra.
- T2 crea skills y hooks en `.claude/`. Quien use Codex o Kiro puede leer esas skills como documentación normal (son archivos `.md`).

---

## 4. Gotchas conocidos

- **`npm start` no arranca** cuando falla un test. No es un error del servidor: corre `npm test` y lee el primer `✖`.
- **"La migración … fue modificada después de aplicarse"**: alguien editó un `.sql` existente. Revierte ese cambio y crea una migración nueva.
- **Tarea 5:** los specs de Playwright se llaman `*.spec.js`, nunca `*.test.js`. Si no, el runner de Node intenta correrlos.
- **Windows / PowerShell 5.1:** no existe `&&`. Usa `;` o corre los comandos uno por uno. `npm run db:reset; npm start` funciona.
- **Puerto 3000 ocupado:** en PowerShell, `$env:PORT=3001; npm start`.
- **PRs apilados: cambia la base ANTES de borrar la rama.** Si el PR B apunta a la rama del PR A (por ejemplo, #3 → `chore/memoria-equipo`), al unir A con "Delete branch" GitHub **cierra B** en vez de reapuntarlo (nos pasó el 2026-12-10). Orden correcto: (1) une A **sin** borrar su rama; (2) en B, "Edit" → cambia la base a `main` (o `gh pr edit B --base main`); (3) recién entonces borra la rama de A. Si ya se cerró: vuelve a subir la rama borrada, reabre B y cámbiale la base.
- **No puedes aprobar tus propios PRs.** GitHub no lo permite: la aprobación la da otro compañero. `main` no está protegida, así que técnicamente se puede unir sin aprobación; la regla del equipo es esperarla (salvo acuerdo en el chat para PRs de solo documentación).
- **`npm run db:reset` borra tu base local.** Un agente debe **preguntar** antes de correrlo (CLAUDE.md y el `ask` de `.claude/settings.json`). Para verificar migraciones o probar la app sin tocar `data/`, arranca con una base temporal: `$env:DB_PATH="$env:TEMP\prueba.db"; $env:PORT=3100; npm run serve` (en Bash: `DB_PATH=/tmp/prueba.db PORT=3100 npm run serve`).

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

### Lecciones de las revisiones
Lo que aprendimos de los errores que atraparon las revisiones de PR. Léelo antes de empezar una tarea.

| Fecha | Quién | Lección | Dónde |
|---|---|---|---|
| 2026-12-10 | David + Alejandro | **TDD solo prueba lo que se te ocurrió probar.** Los tests de la T3 salieron verdes, pero seguían *mi interpretación* ("inscrito y terminó") y no el enunciado ("**Estudiante** elegible", en la columna "Quién" de la tabla de la API). Lección: **antes de escribir tests, haz una lista de requisitos copiando el enunciado frase por frase** (tablas incluidas) y escribe un test por cada una. Antes de abrir el PR, pasa el skill `revisar-cambios` | PR #5, revisión de Alejandro |
| 2026-12-10 | David + Alejandro | **Una regla en dos lugares se desincroniza.** La regla "¿quién puede reseñar?" vive en el servidor y en la página; al corregir una, la otra quedó mal. Lección: el servidor decide siempre; si la interfaz necesita la misma regla, sácala a una **función pura con tests** (como `canReview` en `public/js/core/reviews.js`) y, al corregir, **suma** condiciones en vez de reemplazarlas | PR #5, `f5cc009` |
| 2026-12-10 | David + Alejandro | **Un skill no puede contradecir a `CLAUDE.md`.** `nueva-migracion` mandaba a correr `db:reset` sin preguntar. Al escribir o revisar un skill, compara cada comando con las secciones "Permisos" y "Qué NO hacer" | PR #3, `b8d448e` |
| 2026-12-10 | Equipo | **La revisión humana sí atrapa lo que la IA no ve.** Alejandro encontró 3 problemas que los 220+ tests no veían, porque probó en el navegador y leyó el enunciado línea por línea. Revisar un PR = correr `npm test` **y** probar a mano **y** comparar con el enunciado | PRs #3 y #5 |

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
