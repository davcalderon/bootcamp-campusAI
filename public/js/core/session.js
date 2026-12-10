// Estado de sesión del usuario y barra de navegación.
import { api } from './api.js';
import { qs, toast } from './dom.js';
import { initials } from './format.js';
import { esc } from './html.js';

/** Estado compartido de la sesión. Muta sus propiedades, nunca lo reasignes. */
export const session = { user: null, pendingReviews: 0 };

export const $nav = document.getElementById('nav');
export function requireLogin() {
  if (!session.user) { location.hash = `#/login?next=${encodeURIComponent(location.hash)}`; return false; }
  return true;
}
export async function refreshPending() {
  session.pendingReviews = 0;
  if (session.user && session.user.role !== 'student') {
    try { session.pendingReviews = (await api('GET', '/api/instructor/submissions?status=pending')).length; } catch { /* ignore */ }
  }
}
export function renderNav() {
  const h = location.hash || '#/';
  const link = (href, label) => `<a href="${href}" class="${h.startsWith(href) && href !== '#/' ? 'active' : ''}">${label}</a>`;
  let html = link('#/', 'Explorar');
  if (session.user) {
    html += link('#/mi-aprendizaje', 'Mi aprendizaje');
    if (session.user.role !== 'student') html += link('#/ensenar', 'Enseñar') + link('#/revisiones', `Revisiones${session.pendingReviews ? `<span class="badge-count">${session.pendingReviews}</span>` : ''}`);
    if (session.user.role === 'admin') html += link('#/admin', 'Admin');
    html += `<a href="#/perfil" class="user-chip" title="${esc(session.user.email)}"><span class="avatar">${esc(initials(session.user.name))}</span></a>
      <button class="btn ghost sm" id="logout-btn">Salir</button>`;
  } else {
    html += link('#/verificar', 'Verificar certificado') + `<a href="#/login">Iniciar sesión</a><a href="#/registro" class="btn sm" style="color:#fff">Únete gratis</a>`;
  }
  $nav.innerHTML = html;
  const lb = qs('#logout-btn');
  if (lb) lb.onclick = async () => { await api('POST', '/api/auth/logout'); session.user = null; location.hash = '#/'; renderNav(); toast('Sesión cerrada'); };
}
