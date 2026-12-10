/**
 * Responsabilidades post-ruta.
 *
 * Flujo: el instructor las define → se desbloquean cuando el estudiante
 * termina TODO el contenido → el estudiante entrega → el instructor aprueba
 * o pide cambios → con todas aprobadas se emite el certificado.
 */
import { ForbiddenError, NotFoundError, ValidationError } from '../../core/errors.js';
import * as v from '../../core/validation.js';
import { SUBMISSION_FILTERS, parseResponsibilityInput, parseReviewInput, parseSubmissionInput } from './schemas.js';

export class ResponsibilityService {
  /**
   * @param {import('./repository.js').ResponsibilityRepository} repository
   * @param {{courseService: import('../courses/service.js').CourseService,
   *          progressService: import('../progress/service.js').ProgressService,
   *          certificateService: import('../certificates/service.js').CertificateService}} deps
   */
  constructor(repository, { courseService, progressService, certificateService }) {
    this.repo = repository;
    this.courses = courseService;
    this.progress = progressService;
    this.certificates = certificateService;
  }

  #find(id) {
    const r = this.repo.findById(v.id(id, 'Responsabilidad'));
    if (!r) throw new NotFoundError('Responsabilidad no encontrada');
    return r;
  }

  #managed(actor, id) {
    const r = this.#find(id);
    this.courses.assertCanManage(actor, this.courses.getCourse(r.course_id));
    return r;
  }

  // ---- vista del estudiante ----------------------------------------------------
  listForStudent(user, courseId) {
    const course = this.courses.getCourse(courseId);
    this.courses.assertCanAccess(user, course);
    const progress = this.progress.contentProgress(user.id, course.id);
    return {
      course: { id: course.id, title: course.title, color: course.color },
      unlocked: progress.finished,
      contentCompletedAt: this.progress.enrollment(user.id, course.id)?.completed_at || null,
      progress,
      stats: this.progress.responsibilityStats(user.id, course.id),
      certificate: this.certificates.find(user.id, course.id),
      items: this.repo.listWithSubmissions(course.id, user.id),
    };
  }

  submit(user, responsibilityId, body) {
    const r = this.#find(responsibilityId);
    if (!this.progress.isEnrolled(user.id, r.course_id)) throw new ForbiddenError('Debes inscribirte en el curso');
    if (!this.progress.contentProgress(user.id, r.course_id).finished) {
      throw new ForbiddenError('Completa todo el contenido de la ruta para desbloquear las responsabilidades');
    }
    const input = parseSubmissionInput(body);
    const existing = this.repo.findSubmission(r.id, user.id);
    if (existing?.status === 'approved') throw new ValidationError('Esta responsabilidad ya fue aprobada');
    if (existing) this.repo.resubmit(existing.id, input);
    else this.repo.insertSubmission(r.id, user.id, input);
  }

  // ---- gestión (instructor) ----------------------------------------------------
  create(actor, courseId, body) {
    const course = this.courses.getCourse(courseId);
    this.courses.assertCanManage(actor, course);
    return { id: this.repo.create(course.id, parseResponsibilityInput(body)) };
  }

  update(actor, id, body) {
    this.repo.update(this.#managed(actor, id).id, parseResponsibilityInput(body));
  }

  remove(actor, id) {
    const r = this.#managed(actor, id);
    this.repo.delete(r.id);
    // Quien ya cumplía todo lo demás obtiene su certificado.
    this.certificates.issueForAllEligible(r.course_id);
  }

  move(actor, id, dir) {
    this.repo.move(this.#managed(actor, id).id, v.integer(dir));
  }

  listSubmissions(actor, { status = 'pending', courseId = 0 } = {}) {
    return this.repo.listSubmissions({
      status: SUBMISSION_FILTERS.includes(status) ? status : 'pending',
      instructorId: actor.role === 'admin' ? null : actor.id,
      courseId: v.integer(courseId, { fallback: 0 }),
    });
  }

  review(actor, submissionId, body) {
    const s = this.repo.findSubmissionWithCourse(v.id(submissionId, 'Entrega'));
    if (!s) throw new NotFoundError('Entrega no encontrada');
    this.courses.assertCanManage(actor, this.courses.getCourse(s.course_id));
    const input = parseReviewInput(body);
    this.repo.review(s.id, input, actor.id);
    if (input.status === 'approved') this.certificates.issueIfEligible(s.user_id, s.course_id);
  }
}
