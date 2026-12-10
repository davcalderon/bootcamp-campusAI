---
name: nueva-migracion
description: Cambiar el esquema de la base de datos de CampusIA (crear una tabla, agregar una columna o un índice). Úsalo siempre que una tarea necesite guardar datos nuevos o cambiar cómo se guardan; también cuando alguien pida "editar la migración 001", que NUNCA se edita.
---

# Skill: nueva migración

## La regla que no se rompe
**Una migración aplicada no se edita ni se borra.** `src/database/migrator.js` guarda un checksum de cada archivo en `schema_migrations`. Si el archivo cambia, la app **se niega a arrancar** ("La migración … fue modificada después de aplicarse"). El hook `protect-files` bloquea esas ediciones. Cualquier cambio de esquema va en un archivo **nuevo**.

## Pasos
1. **Mira cuál es el último número:** lista `src/database/migrations/`. Hoy existe `001_esquema_inicial.sql`, así que la siguiente es `002_…`. Si otra rama del equipo ya creó una `002`, usa `003`: el migrador rechaza números repetidos. Revísalo en `memory.md` y en los PRs abiertos.
2. **Nombre:** `NNN_descripcion_en_snake_case.sql` (tres dígitos, guion bajo, minúsculas). Por ejemplo, `002_resenas.sql`. El migrador rechaza nombres que no sigan ese formato.
3. **Contenido**, siguiendo el estilo de `001_esquema_inicial.sql`:
   ```sql
   CREATE TABLE reviews (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
     comment TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL DEFAULT (datetime('now')),
     updated_at TEXT NOT NULL DEFAULT (datetime('now')),
     UNIQUE (course_id, user_id)
   );

   CREATE INDEX idx_reviews_course ON reviews(course_id);
   ```
   Checklist:
   - [ ] Cada FK con `REFERENCES tabla(id)`.
   - [ ] `ON DELETE CASCADE` si el dato depende de su padre (si se borra el curso, se borran sus reseñas). `ON DELETE SET NULL` si el dato debe sobrevivir (como `submissions.reviewer_id`).
   - [ ] **Un índice por cada FK** que se use para filtrar: `CREATE INDEX idx_<tabla>_<columna> ON <tabla>(<columna>);`.
   - [ ] `CHECK` para rangos y enumerados (`CHECK (status IN ('a','b'))`).
   - [ ] `UNIQUE` para las reglas de "uno por usuario".
   - [ ] Fechas como `TEXT` con `DEFAULT (datetime('now'))`.
   - [ ] Para **agregar una columna** a una tabla existente: `ALTER TABLE x ADD COLUMN y TEXT NOT NULL DEFAULT '';` (SQLite exige `DEFAULT` si es `NOT NULL`).
4. **Tests:** `npm test` incluye `migrator.test.js` → "las migraciones reales del proyecto aplican sobre una base vacía". Si tu SQL tiene un error, falla ahí. Los tests usan `:memory:`, así que no tocan `data/`.
5. **Datos demo** (si la tarea los necesita): agrégalos en `src/database/seed/`, no en la migración.
6. **Verifica el arranque con una base temporal**, sin tocar `data/`. El servidor crea la base, aplica todas las migraciones y carga los datos demo al arrancar:
   ```
   # Bash / Git Bash
   DB_PATH=/ruta/temporal/prueba.db PORT=3100 npm run serve
   # PowerShell 5.1 (no existe VAR=x cmd)
   $env:DB_PATH="$env:TEMP\prueba.db"; $env:PORT=3100; npm run serve
   ```
   Si arranca sin el error "La migración … fue modificada", está bien. Detenlo con `Ctrl + C` y borra el archivo temporal.

   `npm run db:reset` **borra tu base local** (`data/lms.db`). CLAUDE.md exige **preguntar antes** de ejecutarlo (el permiso en `.claude/settings.json` está en `ask`). Un agente **no** lo corre por su cuenta: lo propone y espera a que la persona lo autorice.

## Si alguien pide "edita la 001"
No la edites. Explica que tiene checksum y crea `00N_…` con el `ALTER TABLE` o el `CREATE TABLE` equivalente. Si en **tu** máquina ya la editaste por error: revierte el archivo (`git checkout -- src/database/migrations/001_esquema_inicial.sql`) y, si no hay nada que conservar, **pregunta** a la persona si quiere ejecutar `npm run db:reset` (borra su base local). No lo ejecutes sin su autorización explícita.
