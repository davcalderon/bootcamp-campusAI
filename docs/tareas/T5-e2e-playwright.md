# Tarea 5: Pruebas E2E en navegador con Playwright

**Tipo:** Tools · **Practicas:** incorporar una herramienta externa, pruebas de UI robustas, skill de testing propia

## Contexto
La suite actual prueba la API a fondo, pero **nadie prueba la interfaz**: un error en `public/js/` puede dejar la app inservible y todos los tests seguirían en verde. Vas a agregar pruebas en navegador real con **Playwright**.

> Esta es la **única** tarea en la que se permite agregar una dependencia: `@playwright/test` como `devDependency`.

## Lo que tienes que construir
1. **Infraestructura**
   - `npm i -D @playwright/test` y `npx playwright install chromium`.
   - `playwright.config.js` con `webServer` que levante la app con una base **aislada** (por ejemplo `DB_PATH=data/e2e.db PORT=3100 npm run serve`) y la recree antes de cada corrida, para que las pruebas no dependan de lo que hiciste a mano.
   - Los specs van en `tests/ui/*.spec.js`. **Ojo:** no uses la extensión `.test.js`, porque el runner de Node la tomaría como un test suyo.
   - Script `npm run test:ui`. **No** lo agregues a `npm start` (es más lento); sí debe pasar antes de entregar.
2. **Specs obligatorios**
   - **Smoke:** la home carga y el catálogo muestra los 3 cursos demo.
   - **Login:** el estudiante entra y llega a "Mi aprendizaje".
   - **Lección:** completar una lectura actualiza el porcentaje de progreso.
   - **Quiz:** responder mal muestra la retroalimentación y "Reintentar"; responder bien lo aprueba.
   - **Regresión de la Tarea 1:** al abrir un quiz como estudiante, la respuesta de red de la lección **no** contiene `correct_index` (usa `page.waitForResponse`).
   - **Instructor:** aprueba una entrega desde "Revisiones" y el estudiante ve el estado "Aprobada".
3. **Skill `e2e-playwright`** en `.claude/skills/`: tus convenciones para escribir specs en este repo (localizadores, fixtures de login, cómo sembrar datos, qué evitar).

## Reglas de calidad (no negociables)
- Localizadores por rol, label o texto (`getByRole`, `getByLabel`, `getByText`). **Nada** de selectores CSS frágiles ni XPath.
- **Prohibido** `page.waitForTimeout()`: usa aserciones que reintentan (`await expect(locator).toBeVisible()`).
- Cada test es independiente (sin depender del orden ni del estado de otro test).
- Si un elemento no se puede localizar de forma accesible (por ejemplo, un `<label>` no asociado a su `<input>`), **mejora el HTML** de la vista. Arreglar la accesibilidad es parte de la tarea.

## Criterios de aceptación
- [ ] `npm run test:ui` pasa 3 veces seguidas (sin flakiness).
- [ ] `npm test` sigue en verde y `npm start` no depende de Playwright.
- [ ] Si rompes a propósito una vista (por ejemplo, un error en `views/learn.js`), algún spec falla. Muéstralo en el PR.
- [ ] La skill `e2e-playwright` existe y la usaste para escribir al menos uno de los specs.
