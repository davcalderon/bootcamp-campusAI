import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ValidationError } from '../../src/core/errors.js';
import * as v from '../../src/core/validation.js';

describe('validation.text', () => {
  it('recorta espacios', () => assert.equal(v.text('  hola  ', { field: 'x' }), 'hola'));
  it('convierte null/undefined a cadena vacía', () => assert.equal(v.text(undefined, { field: 'x' }), ''));
  it('rechaza vacío si es obligatorio', () => assert.throws(() => v.text('   ', { field: 'Nombre', required: true }), ValidationError));
  it('valida longitud mínima y máxima', () => {
    assert.throws(() => v.text('a', { field: 'x', min: 2 }), /al menos 2/);
    assert.throws(() => v.text('abc', { field: 'x', max: 2 }), /superar 2/);
  });
});

describe('validation.integer', () => {
  it('usa el valor por defecto si no es número', () => assert.equal(v.integer('abc', { fallback: 7 }), 7));
  it('acota al rango', () => {
    assert.equal(v.integer(999, { min: 1, max: 10 }), 10);
    assert.equal(v.integer(-5, { min: 1, max: 10 }), 1);
  });
});

describe('validation.id', () => {
  it('acepta enteros positivos', () => assert.equal(v.id('12'), 12));
  for (const bad of ['0', '-1', 'abc', '1.5', '']) {
    it(`rechaza "${bad}"`, () => assert.throws(() => v.id(bad), ValidationError));
  }
});

describe('validation de URLs, correo, color y enumerados', () => {
  it('solo acepta http/https', () => {
    assert.equal(v.isHttpUrl('https://a.com'), true);
    assert.equal(v.isHttpUrl('javascript:alert(1)'), false);
    assert.equal(v.isHttpUrl('ftp://a.com'), false);
  });
  it('optionalUrl acepta vacío y rechaza esquemas peligrosos', () => {
    assert.equal(v.optionalUrl('', 'Enlace'), '');
    assert.throws(() => v.optionalUrl('javascript:alert(1)', 'Enlace'), ValidationError);
  });
  it('normaliza el correo a minúsculas', () => assert.equal(v.email(' Ana@Test.COM '), 'ana@test.com'));
  it('rechaza correos inválidos', () => assert.throws(() => v.email('no-es-correo'), ValidationError));
  it('hexColor devuelve el fallback si es inválido', () => {
    assert.equal(v.hexColor('#A1b2C3', '#000000'), '#A1b2C3');
    assert.equal(v.hexColor('red', '#000000'), '#000000');
  });
  it('oneOf', () => assert.equal(v.oneOf('x', ['a', 'b'], 'a'), 'a'));
});
