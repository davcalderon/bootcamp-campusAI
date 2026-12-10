/** Logger mínimo con niveles. Usar SIEMPRE esto en src/, nunca console.* directamente. */
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

/**
 * @param {keyof LEVELS} level
 */
export function createLogger(level = 'info') {
  const threshold = LEVELS[level] ?? LEVELS.info;
  const write = (name, method) => (...args) => {
    if (LEVELS[name] >= threshold) method(`[${new Date().toISOString()}] ${name.toUpperCase()}`, ...args);
  };
  return {
    debug: write('debug', console.debug),
    info: write('info', console.info),
    warn: write('warn', console.warn),
    error: write('error', console.error),
  };
}
