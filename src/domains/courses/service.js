/**
 * Catálogo, CRUD de cursos y política de acceso a un curso.
 * Otros dominios usan getCourse/assertCanManage/assertCanAccess para no
 * duplicar reglas de permisos.
 */
import { ForbiddenError, NotFoundError } from '../../core/errors.js';
import * as v from '../../core/validation.js';
import { parseCourseInput } from './schemas.js';

export class CourseService {
  /**
   * @param {import('./repository.js').CourseRepository} repository
   * @param {import('../progress/service.js').ProgressService} progressService
   */
  constructor(repository, progressService) {
    this.repo = repository;
    this.progress = progressService;
  }

  // ---- política de acceso -------------------------------------------------
  getCourse(id) {
    const course = this.repo.findById(v.id(id, 'Curso'));
    if (!course) throw new NotFoundError('Curso no encontrado');
    return course;
  }

  canManage(user, course) {
    return !!user && (user.role === 'admin' || course.instructor_id === user.id);
  }

  assertCanManage(user, course) {
    if (!this.canManage(user, course)) throw new ForbiddenError();
  }

  /** Inscrito o gestor del curso. */
  assertCanAccess(user, course) {
    if (!this.canManage(user, course) && !this.progress.isEnrolled(user.id, course.id)) {
      throw new ForbiddenError('Debes inscribirte en el curso');
    }
  }

  /** Un curso sin publicar solo lo ven sus gestores. */
  getVisibleCourse(user, id) {
    const course = this.getCourse(id);
    if (!course.published && !this.canManage(user, course)) throw new NotFoundError('Curso no encontrado');
    return course;
  }

  // ---- catálogo ------------------------------------------------------------
  listCatalog(user, { q = '', category = '' } = {}) {
    return this.repo.searchPublished({ q: String(q).trim(), category: String(category).trim() }).map((c) => {
      const enrolled = user ? this.progress.isEnrolled(user.id, c.id) : false;
      return { ...c, enrolled, progress: enrolled ? this.progress.contentProgress(user.id, c.id).percent : null };
    });
  }

  categories() {
    return this.repo.publishedCategories();
  }

  findWithStats(id) {
    return this.repo.findWithStats(id);
  }

  listEnrolled(userId) {
    return this.repo.listEnrolled(userId);
  }

  // ---- gestión (instructor/admin) -----------------------------------------
  listForInstructor(actor) {
    return this.repo.listForInstructor(actor.role === 'admin' ? null : actor.id);
  }

  create(actor, body) {
    return { id: this.repo.create(actor.id, parseCourseInput(body)) };
  }

  update(actor, id, body) {
    const course = this.getCourse(id);
    this.assertCanManage(actor, course);
    this.repo.update(course.id, parseCourseInput(body));
  }

  remove(actor, id) {
    const course = this.getCourse(id);
    this.assertCanManage(actor, course);
    this.repo.delete(course.id);
  }
}
