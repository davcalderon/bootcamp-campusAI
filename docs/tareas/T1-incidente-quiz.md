# Tarea 1: Incidente en producción: dos bugs en los quizzes

**Tipo:** Bugfix · **Prioridad:** Alta · **Practicas:** TDD de regresión, investigación de código ajeno con Claude Code

## Contexto
Llegaron dos tickets de soporte el mismo día. Ambos afectan a los quizzes.

> **Ticket #482 (Seguridad)**
> "Hola, soy estudiante de la Ruta de IA. Un compañero me mostró que si abres las herramientas de desarrollador del navegador (pestaña *Red*) al entrar a un quiz, en la respuesta del servidor aparece cuál es la opción correcta de cada pregunta, **antes de responder**. Así cualquiera aprueba sin estudiar."

> **Ticket #487 (Calificación)**
> "Soy instructora. Armé un quiz de 10 preguntas para mi curso. Una estudiante respondió 7 bien (70 %) y la plataforma le dijo que **reprobó**. Según la política de la academia, se aprueba con 70 % o más. Ya van tres reclamos."

## Lo que tienes que hacer
1. **Investiga** con Claude Code dónde se origina cada problema. No adivines: reprodúcelo.
2. Para **cada** bug, escribe primero un **test de regresión que falle** por la razón correcta. Ejecútalo y guarda la evidencia del rojo.
3. Corrige el código con el **cambio mínimo** que respete la arquitectura.
4. Confirma que tu test pasa y que **toda** la suite sigue en verde.

## Criterios de aceptación
- [ ] Un estudiante que abre un quiz **no** recibe la respuesta correcta ni la explicación de ninguna pregunta.
- [ ] El instructor del curso (y un admin) **sí** siguen recibiéndolas al abrir la lección.
- [ ] Después de responder, el estudiante sigue viendo la retroalimentación por pregunta (cuál era la correcta y la explicación). **Esto ya funciona; no lo rompas.**
- [ ] 7 de 10 (70 %) aprueba y 6 de 10 (60 %) reprueba. Prueba **ambos lados del límite**.
- [ ] Los tests nuevos tienen nombres que describen el comportamiento (no "bug 482").
- [ ] `npm test` en verde.

## Pistas
- `tests/helpers/factories.js` ya tiene lo necesario: `createCourse(instructor, { quizzes: [{ questions: [...] }] })` y `question(indiceCorrecto)`.
- `CLAUDE.md` → "Reglas de negocio" describe cómo **debería** comportarse el sistema.
- Pídele a Claude que primero te **explique** el flujo de un quiz de punta a punta (router → servicio → repositorio → frontend) antes de cambiar nada.

## Entregable
Rama `tarea/1-incidente-quiz` con:
- los tests de regresión;
- el arreglo;
- en el PR, para cada ticket: **causa raíz** en una o dos frases, salida del test en rojo antes del arreglo y en verde después.
