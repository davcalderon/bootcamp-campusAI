/**
 * Tests unitarios con repositorios falsos: muestran cómo probar reglas de
 * negocio sin base de datos ni HTTP.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CertificateService } from '../../src/domains/certificates/service.js';
import { ProgressService } from '../../src/domains/progress/service.js';

function fakeProgressRepo({ total = 0, done = 0, resp = { total: 0, approved: 0, pending: 0, changes: 0 }, enrolled = [] } = {}) {
  return {
    lessonCounts: () => ({ total, done }),
    responsibilityCounts: () => resp,
    findEnrollment: (userId) => (enrolled.includes(userId) ? { user_id: userId } : null),
    enrolledUserIds: () => enrolled,
  };
}

describe('ProgressService.contentProgress', () => {
  it('un curso sin lecciones nunca está terminado', () => {
    const p = new ProgressService(fakeProgressRepo({ total: 0, done: 0 })).contentProgress(1, 1);
    assert.deepEqual(p, { total: 0, done: 0, percent: 0, finished: false });
  });
  it('redondea el porcentaje', () => {
    assert.equal(new ProgressService(fakeProgressRepo({ total: 3, done: 1 })).contentProgress(1, 1).percent, 33);
  });
  it('terminado cuando done >= total', () => {
    assert.equal(new ProgressService(fakeProgressRepo({ total: 4, done: 4 })).contentProgress(1, 1).finished, true);
  });
});

describe('CertificateService.issueIfEligible', () => {
  function build(progressOpts) {
    const inserted = [];
    const repo = {
      findForUser: (u, c) => inserted.find((x) => x.u === u && x.c === c) || null,
      insert: (u, c, code) => inserted.push({ u, c, code }),
    };
    return { service: new CertificateService(repo, new ProgressService(fakeProgressRepo(progressOpts))), inserted };
  }

  it('no emite si falta contenido', () => {
    const { service, inserted } = build({ total: 2, done: 1 });
    service.issueIfEligible(1, 1);
    assert.equal(inserted.length, 0);
  });

  it('no emite si faltan responsabilidades aprobadas', () => {
    const { service, inserted } = build({ total: 2, done: 2, resp: { total: 5, approved: 4, pending: 1, changes: 0 } });
    service.issueIfEligible(1, 1);
    assert.equal(inserted.length, 0);
  });

  it('emite con contenido completo y todas las responsabilidades aprobadas, una sola vez', () => {
    const { service, inserted } = build({ total: 2, done: 2, resp: { total: 5, approved: 5, pending: 0, changes: 0 } });
    service.issueIfEligible(1, 1);
    service.issueIfEligible(1, 1);
    assert.equal(inserted.length, 1);
    assert.match(inserted[0].code, /^CIA-[0-9A-F]{10}$/);
  });

  it('un curso sin responsabilidades certifica solo con el contenido', () => {
    const { service, inserted } = build({ total: 1, done: 1 });
    service.issueIfEligible(1, 1);
    assert.equal(inserted.length, 1);
  });
});
