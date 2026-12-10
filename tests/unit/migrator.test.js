import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { openDatabase } from '../../src/database/connection.js';
import { MIGRATIONS_DIR, MigrationError, migrate } from '../../src/database/migrator.js';

describe('migrator', () => {
  let dir;
  let db;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mig-'));
    fs.writeFileSync(path.join(dir, '001_inicial.sql'), 'CREATE TABLE a (id INTEGER);');
    db = openDatabase(':memory:');
  });
  afterEach(() => { db.close(); fs.rmSync(dir, { recursive: true, force: true }); });

  it('aplica migraciones pendientes una sola vez', () => {
    assert.deepEqual(migrate(db, dir), ['001_inicial.sql']);
    assert.deepEqual(migrate(db, dir), []);
  });

  it('aplica nuevas migraciones en orden', () => {
    migrate(db, dir);
    fs.writeFileSync(path.join(dir, '002_columna.sql'), 'ALTER TABLE a ADD COLUMN b TEXT;');
    assert.deepEqual(migrate(db, dir), ['002_columna.sql']);
  });

  it('se niega a arrancar si una migración aplicada fue editada', () => {
    migrate(db, dir);
    fs.writeFileSync(path.join(dir, '001_inicial.sql'), 'CREATE TABLE a (id INTEGER, x TEXT);');
    assert.throws(() => migrate(db, dir), (err) => err instanceof MigrationError && /modificada/.test(err.message));
  });

  it('se niega a arrancar si una migración aplicada fue borrada', () => {
    migrate(db, dir);
    fs.rmSync(path.join(dir, '001_inicial.sql'));
    assert.throws(() => migrate(db, dir), /no existe/);
  });

  it('rechaza nombres que no siguen el formato NNN_descripcion.sql', () => {
    fs.writeFileSync(path.join(dir, 'nueva-tabla.sql'), 'SELECT 1;');
    assert.throws(() => migrate(db, dir), /Nombre de migración inválido/);
  });

  it('rechaza números de migración repetidos', () => {
    fs.writeFileSync(path.join(dir, '001_otra.sql'), 'SELECT 1;');
    assert.throws(() => migrate(db, dir), /número 001/);
  });

  it('una migración con error no deja cambios a medias', () => {
    fs.writeFileSync(path.join(dir, '002_rota.sql'), 'CREATE TABLE b (id INTEGER); ESTO NO ES SQL;');
    assert.throws(() => migrate(db, dir));
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name = 'b'").get().n, 0);
  });

  it('las migraciones reales del proyecto aplican sobre una base vacía', () => {
    const applied = migrate(db, MIGRATIONS_DIR);
    assert.ok(applied.length >= 1);
  });
});
