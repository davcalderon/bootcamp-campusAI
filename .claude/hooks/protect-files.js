#!/usr/bin/env node
/**
 * Hook PreToolUse (Edit|Write|MultiEdit): protege lo intocable.
 *  - Migraciones que YA existen en src/database/migrations/ (tienen checksum: editarlas
 *    impide que la app arranque). Crear una migración nueva sí está permitido.
 *  - Cualquier archivo en data/ (base de datos local).
 *
 * Claude Code envía un JSON por stdin con tool_input.file_path. Si salimos con código 2,
 * la acción se bloquea y el texto de stderr le llega a Claude explicándole qué hacer.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIGRATIONS_DIR = 'src/database/migrations/';

/** Ruta relativa al proyecto, siempre con "/" (también en Windows). */
export function toProjectPath(filePath, projectDir) {
  const normalized = String(filePath).replaceAll('\\', '/');
  const absolute = path.resolve(projectDir, normalized);
  return path.relative(projectDir, absolute).replaceAll('\\', '/');
}

/** Decide si una edición sobre `filePath` debe bloquearse. */
export function checkPath(filePath, projectDir) {
  if (!filePath) return { blocked: false };
  const rel = toProjectPath(filePath, projectDir);
  if (rel.startsWith('..')) return { blocked: false };

  if (rel === 'data' || rel.startsWith('data/')) {
    return {
      blocked: true,
      reason: `Bloqueado: "${rel}" está en data/, la base de datos local (no se versiona y no se edita a mano). `
        + 'Si necesitas datos limpios usa "npm run db:reset"; si necesitas datos demo nuevos, agrégalos en src/database/seed/.',
    };
  }

  if (rel.startsWith(MIGRATIONS_DIR) && fs.existsSync(path.resolve(projectDir, rel))) {
    return {
      blocked: true,
      reason: `Bloqueado: "${rel}" es una migración existente. Las migraciones aplicadas guardan un checksum `
        + 'y, si cambian, la app se niega a arrancar (ver CLAUDE.md, "Base de datos y migraciones"). '
        + 'Crea una migración nueva con el siguiente número: src/database/migrations/00N_descripcion.sql (skill nueva-migracion).',
    };
  }

  return { blocked: false };
}

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8').replace(/^﻿/, '');
  } catch {
    return '';
  }
}

function main() {
  let input;
  try {
    input = JSON.parse(readStdin());
  } catch {
    process.exit(0); // Entrada inesperada: no bloqueamos la sesión por un error del hook.
  }
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const filePath = input?.tool_input?.file_path;
  const { blocked, reason } = checkPath(filePath, projectDir);
  if (blocked) {
    process.stderr.write(`${reason}\n`);
    process.exit(2);
  }
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
