# Tarea 4: Progresión secuencial por módulos

**Tipo:** Cambio de regla de negocio · **Practicas:** modificar comportamiento existente con seguridad, diseñar antes de codificar

## Contexto
Hoy un estudiante inscrito puede abrir **cualquier** lección en cualquier orden. El equipo pedagógico detectó que muchos estudiantes saltan directo a los quizzes finales. **Producto decidió cambiar la regla.**

## Nueva regla
- Los módulos se desbloquean **en orden**. El módulo 1 siempre está abierto; el módulo *N* se desbloquea cuando el estudiante completó **todas** las lecciones de los módulos anteriores (lecturas completadas y quizzes aprobados).
- **Dentro** de un módulo abierto, las lecciones se pueden hacer en cualquier orden.
- Los **gestores del curso** (su instructor y los admins) no tienen restricción.
- La regla se evalúa siempre con el estado **actual** del curso: si el instructor agrega una lección nueva al módulo 1, el estudiante debe completarla para seguir avanzando.

## Especificación
- `GET /api/lessons/:id`, `POST /api/lessons/:id/complete` y `POST /api/lessons/:id/quiz` sobre una lección bloqueada → **403** con el mensaje "Completa el módulo anterior para desbloquear esta lección".
- `GET /api/courses/:id`: cada módulo incluye `locked: true|false` (siempre `false` para los gestores y para quien no está inscrito).
- Interfaz:
  - en el temario de la ficha del curso y en la barra lateral de aprendizaje, los módulos bloqueados muestran el ícono `lock` (`icon('lock')` de `js/core/icons.js`) y sus lecciones **no** son enlaces;
  - el botón "Siguiente ›" no lleva a una lección bloqueada; muestra un aviso en su lugar;
  - el botón "Continuar" de la ficha lleva a la primera lección pendiente **desbloqueada**.

## Criterios de aceptación
- [ ] **Antes de codificar**, escribiste en el PR un breve diseño: dónde vive la regla (¿qué dominio y qué servicio?), qué endpoints cambian y qué tests existentes se ven afectados. *(Sugerencia: usa el modo plan de Claude Code).*
- [ ] Hay tests nuevos para: módulo 1 abierto, módulo 2 bloqueado y luego desbloqueado, bloqueo en los tres endpoints, el gestor sin restricción, `locked` en la ficha y el caso de "lección nueva agregada al módulo 1".
- [ ] Hay al menos un test existente que expresa la **regla vieja**. Encuéntralo y **actualízalo** para la regla nueva, sin borrarlo, y explica el cambio en el PR.
- [ ] El estudiante demo (que tiene el módulo 1 completo) ve el módulo 2 abierto y los módulos 3 y 4 bloqueados.
- [ ] La lógica **no** está duplicada entre el backend y el frontend: el frontend usa `locked` del servidor.
- [ ] `npm test` en verde y `npm start` arranca.

## Pistas
- Piensa qué servicio ya sabe "qué lecciones completó un usuario" y qué servicio decide "quién puede acceder a una lección".
- La factory `completeContent` recorre las lecciones en orden, así que debería seguir funcionando. Si no, entiende por qué antes de cambiarla.
