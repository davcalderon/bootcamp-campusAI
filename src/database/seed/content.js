// Contenido de los cursos de ejemplo (datos puros, sin lógica).

export const AI_RESPONSIBILITIES = [
  {
    title: 'Proyecto aplicado con IA',
    description: `Construye una solución pequeña que resuelva un problema **real** usando IA: un asistente, una automatización, un clasificador, un chatbot o un flujo con un modelo de lenguaje.

**Criterios de aprobación**
- El problema está claramente definido y es relevante para tu contexto.
- La solución funciona y puede demostrarse (repositorio, demo, video o capturas).
- Explicas qué herramientas/modelos usaste y por qué.
- Reportas al menos un resultado medible (tiempo ahorrado, precisión, satisfacción, etc.).`,
    deliverable: 'Enlace al repositorio o demo + descripción (mín. 300 palabras): problema, solución, herramientas, resultados y aprendizajes.',
    due_days: 21,
  },
  {
    title: 'Caso de uso de IA en tu área',
    description: `Identifica un proceso de tu trabajo, estudio o comunidad que pueda mejorarse con IA y documenta una propuesta de implementación.

**Criterios de aprobación**
- Describe el proceso actual (pasos, responsables, tiempos, dolores).
- Propone cómo la IA lo transforma y qué parte sigue haciendo una persona.
- Define 2–3 métricas de impacto (tiempo, costo, calidad, experiencia).
- Estima esfuerzo, datos necesarios y principales riesgos.`,
    deliverable: 'Documento (Google Docs, PDF o Notion) con: proceso actual, propuesta, métricas de impacto, recursos necesarios y riesgos.',
    due_days: 14,
  },
  {
    title: 'Evaluación ética y de riesgos',
    description: `Aplica el checklist de **IA responsable** visto en el Módulo 4 a tu proyecto aplicado o a tu caso de uso.

**Criterios de aprobación**
- Analiza sesgos posibles en datos y resultados.
- Revisa privacidad y manejo de datos personales o confidenciales.
- Define el nivel de supervisión humana y cómo se corrigen errores.
- Propone al menos una mitigación concreta por cada riesgo alto.`,
    deliverable: 'Matriz de riesgos (riesgo, probabilidad, impacto, mitigación, responsable) + conclusión de 1 párrafo.',
    due_days: 14,
  },
  {
    title: 'Transferencia de conocimiento',
    description: `Comparte lo aprendido con tu equipo o comunidad. Enseñar consolida el aprendizaje y multiplica el impacto de la ruta.

**Criterios de aprobación**
- Sesión de 15–20 minutos (presencial o virtual) **o** guía escrita paso a paso.
- Incluye al menos una demostración práctica o ejemplo real.
- Recoges retroalimentación de al menos 3 personas.`,
    deliverable: 'Enlace a la presentación, grabación o guía + resumen del feedback recibido y número de asistentes/lectores.',
    due_days: 30,
  },
  {
    title: 'Plan de aprendizaje continuo (90 días)',
    description: `La IA evoluciona muy rápido. Diseña tu plan personal para seguir creciendo después de la ruta.

**Criterios de aprobación**
- 3 objetivos SMART para los próximos 90 días.
- Recursos concretos (cursos, libros, comunidades, proyectos).
- Cómo y cada cuánto medirás tu progreso.
- Reflexión: qué fue lo más valioso de la ruta y qué te costó más.`,
    deliverable: 'Plan escrito con objetivos SMART, recursos, calendario de seguimiento y reflexión final (mín. 200 palabras).',
    due_days: 7,
  },
];

export const AI_MODULES = [
  {
    title: 'Fundamentos de la Inteligencia Artificial',
    lessons: [
      {
        title: '¿Qué es la Inteligencia Artificial?',
        type: 'reading', duration_min: 10,
        content: `# ¿Qué es la Inteligencia Artificial?

La **Inteligencia Artificial (IA)** es el campo de la computación que busca crear sistemas capaces de realizar tareas que normalmente requieren inteligencia humana: reconocer patrones, entender lenguaje, tomar decisiones o generar contenido.

## Ideas clave
- La IA **no piensa** como una persona: aprende patrones estadísticos a partir de datos.
- Su calidad depende directamente de la **calidad de los datos** y del objetivo con el que se entrena.
- Hoy la usamos a diario: recomendaciones, filtros de spam, traductores, asistentes de voz y chatbots.

## IA, Machine Learning y Deep Learning
1. **IA**: el campo general.
2. **Machine Learning (ML)**: sistemas que aprenden de ejemplos en lugar de seguir reglas escritas a mano.
3. **Deep Learning**: ML basado en redes neuronales con muchas capas, ideal para imágenes, audio y texto.

> Piensa en un proceso de tu día a día que sea repetitivo y basado en patrones: es probablemente un buen candidato para la IA.`,
      },
      {
        title: 'Tipos de IA y su evolución',
        type: 'reading', duration_min: 12,
        content: `# Tipos de IA y su evolución

## IA estrecha vs. IA general
- **IA estrecha (ANI)**: resuelve tareas específicas (clasificar correos, detectar fraude). Es toda la IA que existe hoy en producción.
- **IA general (AGI)**: capacidad hipotética de resolver cualquier tarea intelectual humana. Sigue siendo un tema de investigación y debate.

## Una línea de tiempo breve
- **1950s**: Alan Turing propone su famosa prueba; nace el término "Inteligencia Artificial" (1956).
- **1980s**: sistemas expertos basados en reglas.
- **2010s**: el Deep Learning revoluciona la visión por computadora y el reconocimiento de voz.
- **2020s**: los **modelos de lenguaje grandes (LLMs)** y la **IA generativa** llegan al público masivo.

## IA predictiva vs. generativa
- **Predictiva**: estima un valor o categoría ("¿este cliente abandonará?").
- **Generativa**: crea contenido nuevo: texto, imágenes, código o audio.`,
      },
      {
        title: 'Quiz: Fundamentos de IA',
        type: 'quiz', duration_min: 5,
        questions: [
          { question: '¿Cuál es la relación correcta entre IA, Machine Learning y Deep Learning?', options: ['Son tres campos independientes', 'Deep Learning ⊂ Machine Learning ⊂ IA', 'IA ⊂ Machine Learning ⊂ Deep Learning', 'Machine Learning ⊂ Deep Learning ⊂ IA'], correct_index: 1, explanation: 'El Deep Learning es un tipo de Machine Learning, que a su vez es una rama de la IA.' },
          { question: '¿Qué tipo de IA existe hoy en producción?', options: ['IA general (AGI)', 'Superinteligencia', 'IA estrecha (ANI)', 'Ninguna'], correct_index: 2, explanation: 'Todos los sistemas actuales resuelven tareas específicas: son IA estrecha.' },
          { question: 'Un sistema que redacta un correo a partir de unas notas es un ejemplo de…', options: ['IA predictiva', 'IA generativa', 'Un sistema experto', 'Una base de datos'], correct_index: 1, explanation: 'Crea contenido nuevo (texto), por lo que es IA generativa.' },
        ],
      },
    ],
  },
  {
    title: 'Machine Learning esencial',
    lessons: [
      {
        title: 'Cómo aprenden las máquinas',
        type: 'reading', duration_min: 12,
        content: `# Cómo aprenden las máquinas

Un modelo de Machine Learning aprende ajustando sus parámetros para **minimizar el error** entre sus predicciones y las respuestas correctas.

## Tipos de aprendizaje
- **Supervisado**: aprende de ejemplos etiquetados (correo → spam / no spam).
- **No supervisado**: encuentra estructura sin etiquetas (segmentar clientes en grupos).
- **Por refuerzo**: aprende por prueba y error recibiendo recompensas (robots, juegos).

## El ciclo de un proyecto de ML
1. Definir el problema y la métrica de éxito.
2. Recolectar y preparar datos.
3. Entrenar el modelo y validarlo con datos que **no vio** durante el entrenamiento.
4. Desplegar, monitorear y reentrenar.

## Sobreajuste (overfitting)
Ocurre cuando el modelo "memoriza" los datos de entrenamiento y falla con datos nuevos. Se combate con más datos, validación cruzada y modelos más simples.`,
      },
      {
        title: 'Datos: el combustible de la IA',
        type: 'reading', duration_min: 10,
        content: `# Datos: el combustible de la IA

> "Basura entra, basura sale."

## Calidad de los datos
- **Completos**: sin vacíos críticos.
- **Representativos**: reflejan la realidad donde se usará el modelo.
- **Actualizados**: el mundo cambia y los datos envejecen.
- **Legales y éticos**: obtenidos con consentimiento y respetando la privacidad.

## Datos de entrenamiento, validación y prueba
Separar los datos evita engañarnos: el modelo se evalúa siempre con ejemplos que no ha visto.

## Buenas prácticas
- Documenta de dónde vienen los datos.
- Revisa desbalances (por ejemplo, pocas muestras de un grupo).
- Nunca subas datos confidenciales a herramientas sin autorización.`,
      },
      {
        title: 'Quiz: Machine Learning',
        type: 'quiz', duration_min: 5,
        questions: [
          { question: 'Agrupar clientes por comportamiento sin etiquetas previas es aprendizaje…', options: ['Supervisado', 'No supervisado', 'Por refuerzo', 'Manual'], correct_index: 1, explanation: 'No hay etiquetas: el modelo descubre grupos por sí mismo.' },
          { question: '¿Qué es el sobreajuste (overfitting)?', options: ['Que el modelo es demasiado rápido', 'Que el modelo memoriza el entrenamiento y falla con datos nuevos', 'Que hay demasiados usuarios', 'Que faltan servidores'], correct_index: 1, explanation: 'El modelo se ajusta tanto al entrenamiento que no generaliza.' },
          { question: '¿Por qué se separan datos de prueba?', options: ['Para ahorrar espacio', 'Para evaluar con ejemplos que el modelo no vio', 'Porque es obligatorio por ley', 'Para entrenar más rápido'], correct_index: 1, explanation: 'Así medimos el desempeño real ante datos nuevos.' },
        ],
      },
    ],
  },
  {
    title: 'IA generativa y prompting',
    lessons: [
      {
        title: 'Modelos de lenguaje (LLMs)',
        type: 'reading', duration_min: 12,
        content: `# Modelos de lenguaje grandes (LLMs)

Un **LLM** es un modelo entrenado con enormes cantidades de texto para predecir la siguiente palabra (token). De esa tarea simple emergen capacidades como resumir, traducir, razonar paso a paso y escribir código.

## Conceptos clave
- **Token**: fragmento de texto que procesa el modelo.
- **Ventana de contexto**: cuánto texto puede considerar a la vez.
- **Alucinación**: respuesta convincente pero falsa. ¡Siempre verifica datos importantes!
- **Temperatura**: controla qué tan creativas o deterministas son las respuestas.

## Usos frecuentes
- Redactar y resumir documentos.
- Asistentes de atención al cliente.
- Análisis de texto (sentimiento, clasificación, extracción).
- Asistencia en programación.`,
      },
      {
        title: 'Ingeniería de prompts en la práctica',
        type: 'reading', duration_min: 15,
        content: `# Ingeniería de prompts en la práctica

Un buen prompt es una **instrucción clara con contexto suficiente**.

## Estructura recomendada
1. **Rol / contexto**: quién eres, para quién es el resultado.
2. **Tarea**: qué necesitas exactamente.
3. **Insumos**: el texto, datos o ejemplos.
4. **Formato**: tabla, viñetas, JSON, longitud.
5. **Criterios**: tono, restricciones, qué evitar.

## Ejemplo
\`\`\`
Eres analista de servicio al cliente. Clasifica cada comentario
como "queja", "sugerencia" o "felicitación" y devuelve una tabla
con: comentario, categoría, urgencia (alta/media/baja).
Comentarios:
- "El pedido llegó tarde por segunda vez"
- "Me encantó la atención de Carla"
\`\`\`

## Técnicas útiles
- **Pocos ejemplos (few-shot)**: muestra 2–3 ejemplos del resultado esperado.
- **Paso a paso**: pide que razone antes de responder en tareas complejas.
- **Iterar**: ajusta el prompt según el resultado, como un borrador.`,
      },
      {
        title: 'Quiz: IA generativa',
        type: 'quiz', duration_min: 5,
        questions: [
          { question: '¿Qué es una "alucinación" en un LLM?', options: ['Un error de conexión', 'Una respuesta convincente pero falsa', 'Un modelo muy creativo', 'Un tipo de token'], correct_index: 1, explanation: 'Los LLMs pueden inventar datos con mucha seguridad; hay que verificar.' },
          { question: '¿Cuál de estos elementos NO es parte de la estructura recomendada de un prompt?', options: ['Contexto', 'Formato de salida', 'Contraseña del usuario', 'Criterios'], correct_index: 2, explanation: 'Nunca incluyas credenciales en un prompt.' },
          { question: 'Mostrar 2–3 ejemplos del resultado esperado se conoce como…', options: ['Few-shot prompting', 'Overfitting', 'Fine-tuning', 'Temperatura'], correct_index: 0, explanation: 'Few-shot: se dan pocos ejemplos dentro del prompt.' },
        ],
      },
    ],
  },
  {
    title: 'IA responsable',
    lessons: [
      {
        title: 'Sesgos, privacidad y seguridad',
        type: 'reading', duration_min: 12,
        content: `# Sesgos, privacidad y seguridad

## Sesgos
Si los datos reflejan desigualdades históricas, el modelo las reproduce. Ejemplo: un filtro de hojas de vida entrenado con contrataciones pasadas puede discriminar sin que nadie lo programe explícitamente.

## Privacidad
- Minimiza los datos personales que usas.
- Anonimiza cuando sea posible.
- Conoce la política de datos de cada herramienta antes de pegar información.

## Seguridad
- **Inyección de prompts**: textos maliciosos que intentan cambiar las instrucciones de un asistente.
- **Fuga de información**: el modelo revela datos que no debería.
- Mantén siempre una **persona responsable** que revise decisiones de alto impacto.

## Checklist de IA responsable
1. ¿Quién podría verse perjudicado por un error?
2. ¿Los datos son representativos y legales?
3. ¿Se puede explicar la decisión al usuario?
4. ¿Hay supervisión humana y un canal para reclamar?
5. ¿Cómo se monitorea el sistema en el tiempo?`,
      },
      {
        title: 'Gobernanza y uso responsable en la organización',
        type: 'reading', duration_min: 10,
        content: `# Gobernanza y uso responsable

Adoptar IA no es solo una decisión técnica: requiere **reglas claras** y **responsables definidos**.

## Elementos de una política de IA
- Herramientas aprobadas y para qué datos.
- Qué tareas requieren revisión humana obligatoria.
- Cómo se reportan incidentes.
- Capacitación continua del equipo.

## De estudiante a agente de cambio
Al terminar esta ruta tendrás **responsabilidades post-ruta**: aplicar lo aprendido en un proyecto, documentar un caso de uso, evaluar riesgos, enseñar a otros y planear tu crecimiento. Son la parte más importante del programa: convierten el conocimiento en impacto.`,
      },
      {
        title: 'Quiz: IA responsable',
        type: 'quiz', duration_min: 5,
        questions: [
          { question: 'Un modelo de selección de personal discrimina porque aprendió de contrataciones históricas sesgadas. Esto es un problema de…', options: ['Velocidad', 'Sesgo en los datos', 'Temperatura', 'Ventana de contexto'], correct_index: 1, explanation: 'El modelo reproduce los sesgos presentes en sus datos de entrenamiento.' },
          { question: '¿Qué es la inyección de prompts?', options: ['Una técnica para entrenar más rápido', 'Texto malicioso que intenta cambiar las instrucciones de un asistente', 'Un formato de salida', 'Un tipo de base de datos'], correct_index: 1, explanation: 'Es un riesgo de seguridad propio de los sistemas basados en LLMs.' },
          { question: '¿Qué práctica reduce el riesgo en decisiones de alto impacto?', options: ['Automatizar todo sin revisión', 'Supervisión humana y canal de reclamos', 'Usar más temperatura', 'Ocultar el uso de IA'], correct_index: 1, explanation: 'La supervisión humana es un pilar de la IA responsable.' },
        ],
      },
    ],
  },
];

export const PYTHON_MODULES = [
  {
    title: 'Primeros pasos con Python',
    lessons: [
      { title: 'Variables, tipos y listas', type: 'reading', duration_min: 10, content: `# Variables, tipos y listas

\`\`\`
nombre = "Ana"
edad = 28
notas = [4.5, 3.8, 5.0]
promedio = sum(notas) / len(notas)
print(nombre, promedio)
\`\`\`

- **str**, **int**, **float**, **bool** son los tipos básicos.
- Las **listas** guardan colecciones ordenadas.` },
      { title: 'Quiz: Python básico', type: 'quiz', duration_min: 4, questions: [
        { question: '¿Qué devuelve len([1, 2, 3])?', options: ['2', '3', '6', 'Error'], correct_index: 1, explanation: 'len cuenta los elementos.' },
        { question: '¿Qué tipo es 3.8?', options: ['int', 'str', 'float', 'bool'], correct_index: 2, explanation: 'Los números con decimales son float.' },
      ] },
    ],
  },
  {
    title: 'Análisis de datos con pandas',
    lessons: [
      { title: 'DataFrames en 10 minutos', type: 'reading', duration_min: 10, content: `# DataFrames en 10 minutos

\`\`\`
import pandas as pd
df = pd.read_csv("ventas.csv")
df.head()
df.groupby("region")["total"].sum()
\`\`\`

Un **DataFrame** es una tabla con filas y columnas, ideal para limpiar, filtrar y agrupar datos.` },
      { title: 'Quiz: pandas', type: 'quiz', duration_min: 3, questions: [
        { question: '¿Qué método muestra las primeras filas de un DataFrame?', options: ['df.first()', 'df.head()', 'df.top()', 'df.show()'], correct_index: 1, explanation: 'head() muestra por defecto 5 filas.' },
      ] },
    ],
  },
];

export const PRODUCTIVITY_MODULES = [
  {
    title: 'Asistentes de IA en el día a día',
    lessons: [
      { title: 'Correo, reuniones y documentos', type: 'reading', duration_min: 8, content: `# Correo, reuniones y documentos

Ideas para empezar hoy:
- Resumir hilos largos de correo y extraer tareas.
- Convertir notas de reunión en actas con responsables y fechas.
- Pedir una primera versión de un documento y luego editarla.

> Regla de oro: la IA hace el borrador, **tú** eres responsable del resultado final.` },
      { title: 'Quiz: productividad', type: 'quiz', duration_min: 3, questions: [
        { question: '¿Quién es responsable del resultado final de un documento hecho con IA?', options: ['La herramienta', 'Nadie', 'La persona que lo entrega', 'El proveedor'], correct_index: 2, explanation: 'La IA asiste; la responsabilidad sigue siendo humana.' },
      ] },
    ],
  },
];

