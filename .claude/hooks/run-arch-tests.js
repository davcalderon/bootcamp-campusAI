#!/usr/bin/env node
/**
 * Hook PostToolUse (Edit|Write|MultiEdit): feedback inmediato.
 * Después de editar algo en src/ o tests/, corre los tests de arquitectura
 * (lo mismo que "npm run test:arch"). Si fallan, sale con código 2 y le pasa a
 * Claude por stderr solo las líneas de error, para que lo corrija sin que se lo pidan.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { toProjectPath } from './protect-files.js';

/** ¿La edición de `filePath` amerita correr los tests de arquitectura? */
export function shouldRunArchTests(filePath, projectDir) {
  if (!filePath) return false;
  const rel = toProjectPath(filePath, projectDir);
  return rel.startsWith('src/') || rel.startsWith('tests/');
}

/** Extrae de la salida del runner las líneas útiles: tests fallidos y sus mensajes. */
export function summarizeFailures(output) {
  const lines = String(output).split(/\r?\n/);
  const useful = lines
    .filter((l) => /✖|AssertionError|Error:|'(src|tests|public)\//.test(l) && !/✖ failing tests:/.test(l))
    .map((l) => l.trim());
  return [...new Set(useful)].slice(0, 40).join('\n');
}

/** Lee el JSON de stdin tolerando el BOM que agregan algunas terminales (PowerShell). */
export function readHookInput() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8').replace(/^﻿/, ''));
  } catch {
    return null;
  }
}

function main() {
  const input = readHookInput();
  if (!input) process.exit(0);
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  if (!shouldRunArchTests(input?.tool_input?.file_path, projectDir)) process.exit(0);

  // Equivalente a "npm run test:arch", sin depender de npm/shell (funciona igual en Windows).
  const res = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', '--test', 'tests/architecture/**/*.test.js'], {
    cwd: projectDir,
    encoding: 'utf8',
  });
  if (res.status === 0) process.exit(0);

  const summary = summarizeFailures(`${res.stdout}\n${res.stderr}`) || 'Revisa la salida de "npm run test:arch".';
  process.stderr.write(`Los tests de arquitectura fallaron después de tu edición (npm run test:arch). Corrígelo antes de seguir:\n${summary}\n`);
  process.exit(2);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
