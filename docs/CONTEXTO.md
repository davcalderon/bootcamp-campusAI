# Bienvenida a CampusIA

*Lee esto antes que cualquier otra cosa. No vas a encontrar código aquí, solo el contexto que te hubiera contado una compañera en tu primer día.*

---

## Tu primer día

Imagina que acabas de entrar a trabajar a **CampusIA**, una empresa pequeña que vende cursos en línea. Te dan una laptop, acceso al repositorio y una frase: *"La plataforma ya está en producción, hay gente usándola todos los días. Tu trabajo es mejorarla sin romperla."*

Eso es exactamente lo que vas a vivir en este proyecto. No empiezas con una hoja en blanco. Llegas a algo que ya existe, que alguien más construyó, con decisiones que no tomaste tú y reglas que tienes que entender antes de cambiar nada. Así es casi siempre en la vida real.

## ¿Qué es CampusIA?

Es una plataforma de cursos, parecida a las que seguramente ya usaste para aprender algo en internet. Hoy ofrece tres cursos, y el más importante es la **Ruta de Inteligencia Artificial Aplicada**.

La plataforma tiene tres tipos de personas:

- **Estudiantes.** Se inscriben en un curso, leen las lecciones, responden pequeños exámenes (los *quizzes*) y conversan en el foro del curso.
- **Instructores.** Arman los cursos: escriben las lecciones, crean los quizzes y, sobre todo, revisan el trabajo final de sus estudiantes.
- **Administradores.** Ven cómo va la plataforma en general y pueden cambiar el rol de las personas.

## El recorrido de un estudiante

Lo que hace especial a CampusIA es que **terminar las lecciones no es el final**. El camino de un estudiante es así:

1. **Se inscribe** en la ruta de IA.
2. **Aprende:** avanza por los módulos leyendo lecciones y aprobando quizzes. Para aprobar un quiz necesita al menos un 70 %.
3. **Desbloquea sus responsabilidades.** Cuando completa todo el contenido, se le abren cinco tareas prácticas: aplicar lo aprendido en un proyecto real, enseñarle a alguien más, aportar a la comunidad, y otras parecidas.
4. **Entrega y recibe retroalimentación.** Su instructor revisa cada entrega y la aprueba o le pide cambios.
5. **Se certifica.** Cuando todas sus responsabilidades están aprobadas, la plataforma le entrega automáticamente un certificado con un código que cualquiera puede verificar.

La idea de fondo es que no basta con *consumir* contenido: hay que *demostrar* que lo aprendiste.

Antes de leer cualquier otra cosa, **recorre la app tú misma o tú mismo** con los tres usuarios de prueba que aparecen en el README. Entender el producto como lo usa la gente es el mejor punto de partida.

## Cómo trabaja este equipo

El equipo de CampusIA aprendió a la mala que un cambio pequeño puede tumbar todo. Por eso el proyecto tiene varias "alarmas" que se activan cuando algo sale mal:

- **Hay pruebas automáticas que vigilan casi todo.** Son más de 170 y revisan que la plataforma se comporte como debe: que un estudiante no vea cosas que no le corresponden, que el certificado se entregue en el momento correcto, etc.
- **Si una prueba falla, la plataforma no arranca.** Puede parecer exagerado, pero es a propósito: es mejor enterarte en tu computadora que por la queja de un usuario.
- **El proyecto tiene un orden interno**, y hay pruebas que se aseguran de que se respete. Si escribes algo en el lugar equivocado, lo vas a saber de inmediato.
- **La historia de la base de datos no se reescribe.** Si necesitas cambiar cómo se guarda la información, agregas un cambio nuevo; no editas los anteriores.

No veas estas alarmas como obstáculos. Son la red de seguridad que te permite hacer cambios con confianza. Una regla de oro del equipo: **si una prueba te molesta, nunca la apagues.** O tu cambio tiene un problema, o la regla del negocio cambió y la prueba debe actualizarse para reflejarlo.

## Tu compañero de trabajo: Claude Code

En este proyecto no trabajas sola ni solo. Vas a tener a **Claude Code (u otro proveedor)**, un asistente de programación que puede leer el proyecto, explicarte cómo funciona, proponer cambios y ejecutar las pruebas.

Pero un asistente es tan bueno como las instrucciones y herramientas que le das. Parte central de este curso es aprender a **armarle su caja de herramientas**:

- **El manual del proyecto (`CLAUDE.md`).** Es lo primero que lee Claude cada vez que empieza a trabajar. Ahí están las reglas del equipo, y tú puedes mejorarlo.
- **Las skills.** Son recetas que tú escribes para tareas que se repiten, por ejemplo "así se agrega una funcionalidad nueva en este proyecto". Con ellas, Claude hace las cosas al estilo del equipo sin que se lo expliques cada vez.
- **Los hooks.** Son reglas automáticas que se activan solas, como un guardia que dice "no toques esto" o un asistente que corre las pruebas cada vez que algo cambia.
- **El desarrollo guiado por pruebas (TDD).** Primero describes con una prueba lo que *debería* pasar, la ves fallar y solo entonces haces el cambio. Es la forma más segura de trabajar con un asistente: la prueba es el contrato que ambos deben cumplir.

La meta no es que Claude haga el trabajo por ti, sino que **aprendas a dirigirlo**: decidir qué pedirle, revisar lo que hace y construir un flujo de trabajo que puedas llevar a cualquier proyecto futuro.

## Lo que vas a hacer

Tu trabajo está dividido en cinco encargos que llegan como llegarían en una empresa. Cada uno se apoya en el anterior, así que conviene hacerlos en orden.

**1. Apagar un incendio.** Soporte reportó dos problemas con los quizzes. Uno es de seguridad y el otro es injusto con los estudiantes. Tendrás que investigar código que no escribiste, encontrar la causa y corregirla, dejando una prueba que impida que vuelva a pasar.

**2. Armar tu taller.** Antes de construir algo nuevo, preparas tus herramientas: tus propias skills y hooks para trabajar con Claude en este proyecto. Es la tarea más "tuya" de todas, porque lo que construyas aquí lo vas a usar en las siguientes.

**3. Construir algo nuevo.** Los estudiantes quieren poder calificar los cursos que terminaron, y los visitantes quieren ver esas calificaciones antes de inscribirse. Es una funcionalidad completa, de la base de datos a la pantalla, y es tu oportunidad de poner a prueba tus skills.

**4. Cambiar una regla del negocio.** El equipo pedagógico decidió que los estudiantes ya no pueden saltarse módulos: tienen que avanzar en orden. Suena simple, pero cambiar algo que ya funciona sin romper lo demás es uno de los retos más comunes (y más delicados) del oficio.

**5. Probar como lo haría una persona.** Hoy las pruebas revisan la plataforma "por dentro", pero nadie prueba la pantalla que ve el usuario. Vas a incorporar una herramienta que abre un navegador real y recorre la plataforma como lo haría un estudiante.

Cada encargo tiene su enunciado detallado en la carpeta `docs/tareas/`, y el resumen está en el `README`.

## Qué significa hacerlo bien

Al final no solo importa que las cosas funcionen. También importa **cómo** llegaste ahí:

- que hayas escrito las pruebas **antes** del cambio, no después;
- que la plataforma siga arrancando y ninguna alarma haya sido silenciada;
- que tus skills y hooks sean útiles de verdad, al punto de que otra persona del equipo pueda usarlos;
- que puedas **explicar tus decisiones**: qué cambiaste, por qué y qué aprendiste;
- que dejes el proyecto un poco mejor documentado de como lo encontraste.

## Consejos para empezar

- **Primero entiende, después cambia.** Pídele a Claude que te explique cómo funciona una parte antes de pedirle que la modifique.
- **No le creas todo a la primera.** Claude puede equivocarse. Las pruebas son tu forma de comprobarlo.
- **Pasos pequeños.** Un cambio pequeño que funciona vale más que uno grande que no sabes si funciona.
- **Si la plataforma no arranca, no entres en pánico.** Hay una alarma haciendo su trabajo: lee qué prueba falló y por qué.
- **Lo que aprendas, escríbelo.** Si descubres algo que te habría ahorrado una hora, agrégalo al manual o a tus skills. Ese es el espíritu del curso.

Bienvenida o bienvenido al equipo. Ahora sí: abre el `README` y empieza.
