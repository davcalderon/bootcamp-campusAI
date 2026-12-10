/**
 * Tests de los hooks de Claude Code (.claude/hooks/). TDD también aplica al tooling:
 * verifican qué se bloquea, qué se permite y cuándo se corren los tests de arquitectura.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkPath } from '../../.claude/hooks/protect-files.js';
import { shouldRunArchTests, summarizeFailures } from '../../.claude/hooks/run-arch-tests.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HOOKS = path.join(ROOT, '.claude', 'hooks');

/** Ejecuta un hook como lo haría Claude Code: JSON por stdin. */
function runHook(script, input) {
  return spawnSync(process.execPath, [path.join(HOOKS, script)], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT },
    encoding: 'utf8',
  });
}

describe('hook protect-files (PreToolUse)', () => {
  it('bloquea editar una migración que ya existe y sugiere crear una nueva', () => {
    const result = checkPath('src/database/migrations/001_esquema_inicial.sql', ROOT);
    assert.equal(result.blocked, true);
    assert.match(result.reason, /migración nueva/i);
    assert.match(result.reason, /00N_/);
  });

  it('permite crear una migración nueva', () => {
    assert.equal(checkPath('src/database/migrations/099_algo_nuevo.sql', ROOT).blocked, false);
  });

  it('bloquea cualquier archivo dentro de data/', () => {
    const result = checkPath('data/lms.db', ROOT);
    assert.equal(result.blocked, true);
    assert.match(result.reason, /db:reset/);
  });

  it('permite editar código y documentación normales', () => {
    assert.equal(checkPath('src/app.js', ROOT).blocked, false);
    assert.equal(checkPath('CLAUDE.md', ROOT).blocked, false);
  });

  it('entiende rutas absolutas y con barras de Windows', () => {
    const absWindows = path.join(ROOT, 'src', 'database', 'migrations', '001_esquema_inicial.sql');
    assert.equal(checkPath(absWindows, ROOT).blocked, true);
    assert.equal(checkPath('src\\database\\migrations\\001_esquema_inicial.sql', ROOT).blocked, true);
  });

  it('no confunde carpetas con nombre parecido a data/', () => {
    assert.equal(checkPath('database-notes.md', ROOT).blocked, false);
    assert.equal(checkPath('docs/data/notas.md', ROOT).blocked, false);
  });

  it('sin ruta de archivo no bloquea nada', () => {
    assert.equal(checkPath(undefined, ROOT).blocked, false);
  });

  it('como script: sale con código 2 y le explica el motivo a Claude por stderr', () => {
    const res = runHook('protect-files.js', { tool_name: 'Edit', tool_input: { file_path: 'src/database/migrations/001_esquema_inicial.sql' } });
    assert.equal(res.status, 2);
    assert.match(res.stderr, /migración nueva/i);
  });

  it('como script: deja pasar una edición permitida con código 0', () => {
    const res = runHook('protect-files.js', { tool_name: 'Write', tool_input: { file_path: 'src/database/migrations/099_algo_nuevo.sql' } });
    assert.equal(res.status, 0);
  });

  it('como script: tolera el BOM que agrega PowerShell al inicio del JSON', () => {
    const json = JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: 'data/lms.db' } });
    assert.equal(runHook('protect-files.js', `﻿${json}`).status, 2);
  });

  it('como script: un JSON inválido no rompe la sesión (código 0)', () => {
    assert.equal(runHook('protect-files.js', 'esto no es json').status, 0);
  });
});

describe('hook run-arch-tests (PostToolUse)', () => {
  it('corre los tests de arquitectura tras editar src/ o tests/', () => {
    assert.equal(shouldRunArchTests('src/domains/learning/service.js', ROOT), true);
    assert.equal(shouldRunArchTests(path.join(ROOT, 'tests', 'unit', 'algo.test.js'), ROOT), true);
  });

  it('no los corre tras editar documentación u otros archivos', () => {
    assert.equal(shouldRunArchTests('docs/ARQUITECTURA.md', ROOT), false);
    assert.equal(shouldRunArchTests('memory.md', ROOT), false);
    assert.equal(shouldRunArchTests('public/js/main.js', ROOT), false);
    assert.equal(shouldRunArchTests(undefined, ROOT), false);
  });

  it('resume solo las líneas de error de la salida de los tests', () => {
    const output = [
      '✔ admin/ solo contiene archivos permitidos (1ms)',
      '✖ no se usa console.* directamente (usa core/logger.js) (3ms)',
      "  AssertionError [ERR_ASSERTION]: Usa el logger: src/domains/learning/service.js",
      'ℹ fail 1',
    ].join('\n');
    const summary = summarizeFailures(output);
    assert.match(summary, /console\.\*/);
    assert.match(summary, /src\/domains\/learning\/service\.js/);
    assert.doesNotMatch(summary, /admin\/ solo contiene/);
  });

  it('como script: tras editar un .md sale con código 0 sin correr nada', () => {
    const res = runHook('run-arch-tests.js', { tool_name: 'Edit', tool_input: { file_path: 'memory.md' } });
    assert.equal(res.status, 0);
    assert.equal(res.stderr, '');
  });
});
