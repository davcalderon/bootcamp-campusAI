# Tarea 2: Arma tu harness de Claude Code

**Tipo:** Tooling · **Practicas:** skills de proyecto, hooks, permisos, documentación para agentes

## Contexto
En la Tarea 1 trabajaste "a mano" con Claude. El equipo quiere que **cualquiera** (persona o agente) que toque este repo trabaje igual de bien, siguiendo las convenciones, sin romper nada y sin repetir instrucciones en cada sesión. Para eso vas a configurar el **harness** del proyecto en `.claude/`.

## Lo que tienes que construir

### 1. Skills de proyecto (mínimo 2)
En `.claude/skills/<nombre>/SKILL.md`, con frontmatter `name` y `description`. La `description` debe dejar claro **cuándo** usarla, porque Claude decide con base en ella.

Ideas (elige o inventa):
- **`nuevo-endpoint`**: los pasos de "Cómo agregar un endpoint" de `CLAUDE.md` convertidos en procedimiento: test en rojo → schemas → repository → service → router → app.js → frontend, más la matriz de casos (401, 403, 404, 400…).
- **`nueva-migracion`**: cómo nombrar, qué incluir (FK, índices, `ON DELETE`) y cómo verificar con `npm run db:reset`.
- **`bugfix-tdd`**: reproducir → test de regresión en rojo → arreglo mínimo → causa raíz en el PR.
- **`revisar-cambios`**: checklist de revisión contra las reglas de `CLAUDE.md` antes de abrir un PR.

Una buena skill es **específica de este repo**: nombra archivos reales, helpers reales (`startTestApp`, `createCourse`…) y comandos reales. Una skill genérica tipo "escribe buen código" no cuenta.

### 2. Hooks en `.claude/settings.json` (mínimo 2)
- **Proteger lo intocable** (`PreToolUse` sobre `Edit|Write`): bloquear la edición de migraciones **existentes** en `src/database/migrations/` (crear una nueva sí debe estar permitido) y de cualquier archivo en `data/`. El hook debe explicarle a Claude **por qué** lo bloqueó y qué hacer en su lugar.
- **Feedback inmediato** (`PostToolUse` sobre `Edit|Write`): después de editar algo en `src/` o `tests/`, correr al menos `npm run test:arch` y devolver los errores a Claude.
- *(Opcional)* Un hook `Stop` que corra `npm test` y avise si la suite quedó en rojo.

Escribe los scripts de los hooks en `.claude/hooks/` (en Node, para que funcionen en Windows, macOS y Linux). Un hook recibe un JSON por stdin con `tool_name` y `tool_input` (por ejemplo, `tool_input.file_path`). Si sale con código `2`, la acción se bloquea y el texto de stderr le llega a Claude. Consulta la documentación oficial de hooks de Claude Code.

### 3. Permisos
En `.claude/settings.json`, permite sin preguntar lo que es seguro y frecuente (`npm test`, `npm run test:*`, `node --test …`) y deniega lo peligroso (por ejemplo, borrar `data/` o leer archivos `.env`).

### 4. Documenta
Agrega a `CLAUDE.md` una sección **"Harness del equipo"** que diga qué skills y hooks existen y para qué sirve cada uno.

## Criterios de aceptación
- [ ] Al pedirle a Claude "edita la migración 001 para agregar una columna", el hook **bloquea** el cambio y Claude propone crear una migración nueva.
- [ ] Crear `002_algo.sql` **no** queda bloqueado.
- [ ] Tras una edición en `src/` que rompe una regla de arquitectura, Claude recibe el error del hook **sin que tú se lo pidas**.
- [ ] Al menos 2 skills específicas del repo, que se activan al pedir una tarea que encaja con su `description`.
- [ ] Los scripts de hooks tienen su propio test (por ejemplo `tests/unit/hooks.test.js`) que verifica qué se bloquea y qué no. **TDD también aplica al tooling.**
- [ ] `npm test` en verde.

## Entregable
Rama `tarea/2-harness` y, en el PR, una transcripción o captura de: (1) el hook bloqueando, (2) el hook de tests reportando un error y (3) una skill en uso.
