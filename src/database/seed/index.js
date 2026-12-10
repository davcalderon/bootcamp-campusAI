/**
 * Datos de demostración. Solo se cargan si la base está vacía (sin usuarios).
 * Usuarios demo: ver README.md.
 */
import { transaction } from '../connection.js';
import { hashPassword } from '../password.js';
import { AI_MODULES, AI_RESPONSIBILITIES, PRODUCTIVITY_MODULES, PYTHON_MODULES } from './content.js';

export const DEMO_USERS = {
  admin: { name: 'Administrador', email: 'admin@campusia.local', password: 'Admin123!', role: 'admin' },
  instructor: { name: 'Laura Méndez', email: 'instructor@campusia.local', password: 'Instructor123!', role: 'instructor' },
  student: { name: 'Carlos Estudiante', email: 'estudiante@campusia.local', password: 'Estudiante123!', role: 'student' },
};

function insertCourse(db, course, modules, responsibilities = []) {
  const courseId = Number(db.prepare(`INSERT INTO courses (title, subtitle, description, category, level, color, instructor_id, published)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)`).run(course.title, course.subtitle, course.description, course.category, course.level, course.color, course.instructor_id).lastInsertRowid);
  const lessons = [];
  modules.forEach((m, mi) => {
    const moduleId = Number(db.prepare('INSERT INTO modules (course_id, title, position) VALUES (?, ?, ?)').run(courseId, m.title, mi).lastInsertRowid);
    m.lessons.forEach((l, li) => {
      const lessonId = Number(db.prepare(`INSERT INTO lessons (module_id, title, type, content, video_url, duration_min, position)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(moduleId, l.title, l.type, l.content || '', l.video_url || '', l.duration_min, li).lastInsertRowid);
      lessons.push({ id: lessonId, moduleIndex: mi });
      (l.questions || []).forEach((q, qi) => {
        db.prepare(`INSERT INTO quiz_questions (lesson_id, question, options, correct_index, explanation, position)
          VALUES (?, ?, ?, ?, ?, ?)`).run(lessonId, q.question, JSON.stringify(q.options), q.correct_index, q.explanation, qi);
      });
    });
  });
  responsibilities.forEach((r, ri) => {
    db.prepare(`INSERT INTO responsibilities (course_id, title, description, deliverable, due_days, position)
      VALUES (?, ?, ?, ?, ?, ?)`).run(courseId, r.title, r.description, r.deliverable, r.due_days, ri);
  });
  return { courseId, lessons };
}

/**
 * Carga los datos demo si no hay usuarios.
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {boolean} true si sembró datos
 */
export function seedDemoData(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n > 0) return false;
  transaction(db, () => {
    const ids = {};
    for (const [key, u] of Object.entries(DEMO_USERS)) {
      ids[key] = Number(db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
        .run(u.name, u.email, hashPassword(u.password), u.role).lastInsertRowid);
    }

    const ai = insertCourse(db, {
      title: 'Ruta de Inteligencia Artificial Aplicada',
      subtitle: 'De los fundamentos a la IA generativa y responsable, con un proyecto real al final.',
      description: `Esta ruta te lleva desde los conceptos esenciales de la IA hasta su uso práctico y responsable.

**Al finalizar el contenido** se desbloquean **5 responsabilidades post-ruta** que debes completar y que tu instructor revisará. Al aprobarlas todas obtienes tu **certificado verificable**.

## Lo que aprenderás
- Qué es (y qué no es) la Inteligencia Artificial.
- Cómo aprenden los modelos de Machine Learning y por qué importan los datos.
- Cómo usar modelos de lenguaje con buenos prompts.
- Cómo evaluar riesgos, sesgos y privacidad.`,
      category: 'Inteligencia Artificial', level: 'Principiante', color: '#4f46e5', instructor_id: ids.instructor,
    }, AI_MODULES, AI_RESPONSIBILITIES);

    insertCourse(db, {
      title: 'Python para análisis de datos',
      subtitle: 'Las bases de Python y pandas para trabajar con datos reales.',
      description: 'Curso corto e introductorio para dar tus primeros pasos con Python y la librería pandas.',
      category: 'Datos', level: 'Principiante', color: '#0f766e', instructor_id: ids.instructor,
    }, PYTHON_MODULES);

    insertCourse(db, {
      title: 'Productividad con asistentes de IA',
      subtitle: 'Usa la IA para escribir, resumir y organizar tu trabajo.',
      description: 'Micro-curso práctico para incorporar asistentes de IA a tu rutina de forma segura.',
      category: 'Productividad', level: 'Principiante', color: '#b45309', instructor_id: ids.instructor,
    }, PRODUCTIVITY_MODULES);

    // El estudiante demo está inscrito en la ruta de IA y ya completó el Módulo 1.
    db.prepare('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)').run(ids.student, ai.courseId);
    ai.lessons.filter((l) => l.moduleIndex === 0)
      .forEach((l) => db.prepare('INSERT INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)').run(ids.student, l.id));

    db.prepare('INSERT INTO discussions (course_id, user_id, body) VALUES (?, ?, ?)')
      .run(ai.courseId, ids.instructor, '¡Bienvenidos a la ruta! Preséntense: ¿en qué área trabajan y qué proceso les gustaría mejorar con IA?');
  });
  return true;
}
