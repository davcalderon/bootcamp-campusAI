# AGENTS.md

Instrucciones para agentes (Codex y otros que lean este archivo).

Antes de trabajar en este repositorio, lee en este orden:

1. [`CLAUDE.md`](CLAUDE.md): las **reglas** del proyecto (arquitectura, TDD, migraciones, seguridad). Aplican a cualquier agente, no solo a Claude.
2. [`memory.md`](memory.md): la **memoria del equipo** (cómo trabajamos, gotchas y bitácora de decisiones).

## Skills del equipo
Son recetas paso a paso en `.claude/skills/<nombre>/SKILL.md`. Cuando la tarea encaje, **lee el skill antes de empezar**:
- `bugfix-tdd`: corregir un bug o incidente con test de regresión.
- `nuevo-endpoint`: endpoint o dominio nuevo con TDD.
- `nueva-migracion`: cualquier cambio de esquema de la base de datos.
- `revisar-cambios`: revisar la rama antes de abrir o aprobar un PR (solo reporta).

Los hooks de `.claude/` solo los ejecuta Claude Code. Después de editar `src/` o `tests/`, corre `npm run test:arch`; y **nunca** edites una migración existente ni archivos en `data/`.

Si aprendes algo duradero que le sirva al equipo, propón agregarlo a la Bitácora de `memory.md`.
