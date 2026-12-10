import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as errors from '../../src/core/errors.js';
import { Router } from '../../src/core/router.js';

describe('statusFor', () => {
  const cases = [
    [new errors.ValidationError('x'), 400], [new errors.UnauthorizedError(), 401], [new errors.ForbiddenError(), 403],
    [new errors.NotFoundError(), 404], [new errors.ConflictError('x'), 409], [new errors.HttpError(415, 'x'), 415], [new Error('boom'), 500],
  ];
  for (const [err, status] of cases) it(`${err.name} → ${status}`, () => assert.equal(errors.statusFor(err), status));
});

describe('Router', () => {
  it('extrae parámetros de la ruta', () => {
    const r = new Router().get('/api/courses/:id/lessons/:lessonId', () => 'ok');
    const m = r.match('GET', '/api/courses/5/lessons/9');
    assert.deepEqual(m.params, { id: '5', lessonId: '9' });
  });
  it('distingue por método', () => {
    const r = new Router().get('/api/x', () => 1);
    assert.equal(r.match('POST', '/api/x'), null);
  });
  it('falla al registrar una ruta duplicada', () => {
    const r = new Router().get('/api/x', () => 1);
    assert.throws(() => r.get('/api/x', () => 2), /Ruta duplicada/);
  });
  it('exige el prefijo /api/', () => assert.throws(() => new Router().get('/x', () => 1), /\/api\//));
});
