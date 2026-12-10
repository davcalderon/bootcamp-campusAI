/**
 * Pruebas de arquitectura: protegen las convenciones del repo (ver CLAUDE.md).
 * Si fallan, NO las desactives: corrige el código para respetar la capa.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = path.join(ROOT, 'src');
const DOMAINS_DIR = path.join(SRC, 'domains');
const MAX_LINES = 300;
const ALLOWED_DOMAIN_FILES = ['router.js', 'service.js', 'repository.js', 'schemas.js', 'helpers.js'];

const read = (file) => fs.readFileSync(file, 'utf8');
const rel = (file) => path.relative(ROOT, file).replaceAll('\\', '/');
const importsOf = (file) => [...read(file).matchAll(/^\s*import\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]);
const domains = fs.readdirSync(DOMAINS_DIR).filter((d) => fs.statSync(path.join(DOMAINS_DIR, d)).isDirectory());

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

/** Reglas de importación por tipo de archivo dentro de un dominio. */
const IMPORT_RULES = {
  'router.js': { allowed: [/^\.\.\/\.\.\/core\/(guards|http|validation|errors)\.js$/], why: 'el router solo usa core/ (los servicios llegan inyectados desde app.js)' },
  'service.js': { allowed: [/^node:/, /^\.\.\/\.\.\/core\/(errors|validation)\.js$/, /^\.\/(schemas|helpers)\.js$/], why: 'el servicio no toca la base de datos, ni HTTP, ni otros dominios' },
  'repository.js': { allowed: [/^\.\.\/\.\.\/database\/connection\.js$/], why: 'el repositorio solo hace SQL' },
  'schemas.js': { allowed: [/^\.\.\/\.\.\/core\/(errors|validation)\.js$/], why: 'los schemas solo validan' },
  'helpers.js': { allowed: [/^node:/, /^\.\.\/\.\.\/core\/(errors|validation)\.js$/], why: 'los helpers son funciones puras' },
};

describe('arquitectura: estructura de dominios', () => {
  for (const domain of domains) {
    const files = fs.readdirSync(path.join(DOMAINS_DIR, domain));
    it(`${domain}/ solo contiene archivos permitidos`, () => {
      const extra = files.filter((f) => !ALLOWED_DOMAIN_FILES.includes(f));
      assert.deepEqual(extra, [], `Archivos no permitidos en src/domains/${domain}: ${extra.join(', ')}. Permitidos: ${ALLOWED_DOMAIN_FILES.join(', ')}`);
    });
    it(`${domain}/ tiene service.js y repository.js`, () => {
      assert.ok(files.includes('service.js') && files.includes('repository.js'), `src/domains/${domain} debe tener service.js y repository.js`);
    });
    if (files.includes('router.js')) {
      it(`${domain}/router.js está registrado en app.js y tiene tests de integración`, () => {
        assert.match(read(path.join(SRC, 'app.js')), new RegExp(`from './domains/${domain}/router\\.js'`), `Registra las rutas de ${domain} en src/app.js`);
        assert.ok(fs.existsSync(path.join(ROOT, 'tests', 'integration', `${domain}.test.js`)), `Falta tests/integration/${domain}.test.js`);
      });
    }
  }
});

describe('arquitectura: dependencias entre capas', () => {
  for (const domain of domains) {
    for (const file of fs.readdirSync(path.join(DOMAINS_DIR, domain)).filter((f) => IMPORT_RULES[f])) {
      const full = path.join(DOMAINS_DIR, domain, file);
      it(`${domain}/${file} respeta sus importaciones permitidas`, () => {
        const { allowed, why } = IMPORT_RULES[file];
        const bad = importsOf(full).filter((spec) => !allowed.some((re) => re.test(spec)));
        assert.deepEqual(bad, [], `${rel(full)} importa ${bad.join(', ')} — ${why}`);
      });
    }
  }

  it('core/ no depende de dominios ni de la base de datos', () => {
    for (const file of walk(path.join(SRC, 'core'))) {
      const bad = importsOf(file).filter((s) => /domains|database/.test(s));
      assert.deepEqual(bad, [], `${rel(file)} no debe importar ${bad.join(', ')}`);
    }
  });

  it('solo app.js conecta dominios entre sí', () => {
    const offenders = walk(SRC).filter((f) => f.endsWith('.js') && !f.includes(`${path.sep}domains${path.sep}`) && !f.endsWith(`${path.sep}app.js`))
      .filter((f) => importsOf(f).some((s) => s.includes('domains/')));
    assert.deepEqual(offenders.map(rel), []);
  });
});

describe('arquitectura: reglas de código', () => {
  const srcFiles = walk(SRC).filter((f) => f.endsWith('.js'));

  it('no hay SQL fuera de repositorios, base de datos y migraciones', () => {
    const offenders = srcFiles
      .filter((f) => !f.endsWith('repository.js') && !f.includes(`${path.sep}database${path.sep}`))
      .filter((f) => /\.prepare\(|\bdb\.exec\(/.test(read(f)));
    assert.deepEqual(offenders.map(rel), [], 'Mueve las consultas SQL al repository.js del dominio');
  });

  it('no se usa console.* directamente (usa core/logger.js)', () => {
    const offenders = srcFiles.filter((f) => !f.endsWith(`core${path.sep}logger.js`)).filter((f) => /\bconsole\.(log|info|warn|error|debug)\(/.test(read(f)));
    assert.deepEqual(offenders.map(rel), []);
  });

  it('process.env solo se lee en src/config.js', () => {
    const offenders = srcFiles.filter((f) => !f.endsWith('config.js')).filter((f) => /process\.env/.test(read(f)));
    assert.deepEqual(offenders.map(rel), []);
  });

  it(`ningún archivo de src/ supera ${MAX_LINES} líneas`, () => {
    const big = srcFiles.filter((f) => !f.includes(`${path.sep}seed${path.sep}`)).map((f) => [rel(f), read(f).split('\n').length]).filter(([, n]) => n > MAX_LINES);
    assert.deepEqual(big, [], 'Divide el archivo: probablemente mezcla responsabilidades');
  });

  it('los servicios no conocen HTTP (sin status, req, res ni cookies)', () => {
    const offenders = srcFiles.filter((f) => f.endsWith('service.js')).filter((f) => /\b(ctx|req|res)\.|setCookie|statusCode|HttpError/.test(read(f)));
    assert.deepEqual(offenders.map(rel), []);
  });

  it('no hay tests marcados como .only ni .skip', () => {
    const testFiles = walk(path.join(ROOT, 'tests')).filter((f) => f.endsWith('.test.js') && !f.endsWith('architecture.test.js'));
    const offenders = testFiles.filter((f) => /\b(it|describe|test)\.(only|skip)\(|\{\s*skip:\s*true/.test(read(f)));
    assert.deepEqual(offenders.map(rel), [], 'No dejes tests saltados u .only en el repo');
  });
});

describe('arquitectura: frontend', () => {
  const EMOJI = /\p{Extended_Pictographic}/u;
  const frontendFiles = walk(path.join(ROOT, 'public')).filter((f) => /\.(js|html|css)$/.test(f));

  it('la interfaz no usa emojis (usa icon() de public/js/core/icons.js)', () => {
    const offenders = frontendFiles.flatMap((f) => read(f).split('\n')
      .map((line, i) => (EMOJI.test(line) ? `${rel(f)}:${i + 1}` : null)).filter(Boolean));
    assert.deepEqual(offenders, [], 'Reemplaza los emojis por íconos SVG: icon(\'nombre\') de public/js/core/icons.js');
  });
});
