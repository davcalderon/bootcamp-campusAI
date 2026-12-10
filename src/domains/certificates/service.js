/**
 * Emisión y verificación de certificados.
 * Regla: se emite cuando el estudiante terminó TODO el contenido y tiene
 * aprobadas TODAS las responsabilidades del curso (si el curso no tiene
 * responsabilidades, basta con el contenido).
 */
import { randomBytes } from 'node:crypto';
import { NotFoundError } from '../../core/errors.js';

export class CertificateService {
  /**
   * @param {import('./repository.js').CertificateRepository} repository
   * @param {import('../progress/service.js').ProgressService} progressService
   */
  constructor(repository, progressService) {
    this.repo = repository;
    this.progress = progressService;
  }

  find(userId, courseId) {
    return this.repo.findForUser(userId, courseId);
  }

  isEligible(userId, courseId) {
    const content = this.progress.contentProgress(userId, courseId);
    const resp = this.progress.responsibilityStats(userId, courseId);
    return content.finished && resp.approved >= resp.total;
  }

  /** Emite el certificado si corresponde. Idempotente. */
  issueIfEligible(userId, courseId) {
    if (this.find(userId, courseId) || !this.isEligible(userId, courseId)) return this.find(userId, courseId);
    this.repo.insert(userId, courseId, `CIA-${randomBytes(5).toString('hex').toUpperCase()}`);
    return this.find(userId, courseId);
  }

  /** Revisa a todos los inscritos (p. ej. tras eliminar una responsabilidad). */
  issueForAllEligible(courseId) {
    for (const userId of this.progress.enrolledUserIds(courseId)) this.issueIfEligible(userId, courseId);
  }

  verify(code) {
    const cert = this.repo.findPublicByCode(String(code).toUpperCase());
    if (!cert) throw new NotFoundError('Certificado no encontrado');
    return cert;
  }
}
