// Sección "Reseñas" de la ficha del curso (Tarea 3). Separada de course.js para no mezclarla con el temario.
import { api } from '../core/api.js';
import { confirmDialog, qs, qsa, toast } from '../core/dom.js';
import { fmtDateTime, ratingText, stars } from '../core/format.js';
import { esc } from '../core/html.js';
import { icon } from '../core/icons.js';

function form(mine) {
  const current = mine?.rating || 0;
  return `<form id="review-form" class="review-form" novalidate>
    <fieldset class="rating-input"><legend>${mine ? 'Edita tu calificación' : 'Califica este curso'}</legend>
      ${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="rating" value="${n}" ${n === current ? 'checked' : ''}> ${n} ${n === 1 ? 'estrella' : 'estrellas'}</label>`).join('')}
    </fieldset>
    <div class="field"><label for="review-comment">Comentario <span class="hint">(opcional, máximo 1000 caracteres)</span></label>
      <textarea id="review-comment" name="comment" maxlength="1000" placeholder="¿Qué te pareció el curso?">${esc(mine?.comment || '')}</textarea></div>
    <div class="row"><button class="btn">${mine ? 'Actualizar reseña' : 'Publicar reseña'}</button>
      ${mine ? '<button type="button" class="btn ghost" id="review-delete">Eliminar mi reseña</button>' : ''}</div>
  </form>`;
}

function item(r, canManage) {
  return `<li class="review">
    <div class="meta">${stars(r.rating)}<span class="sr-only">${r.rating} de 5</span><b>${esc(r.author)}</b>${r.mine ? '<span class="badge">Tu reseña</span>' : ''}
      <span class="muted small">${fmtDateTime(r.created_at)}</span>
      ${canManage ? `<button class="linkish small" data-moderate="${r.id}" style="color:var(--err)">Eliminar</button>` : ''}</div>
    ${r.comment ? `<p>${esc(r.comment)}</p>` : ''}
  </li>`;
}

/**
 * Pinta y conecta la sección de reseñas.
 * @param {HTMLElement} root contenedor
 * @param {{courseId: number, eligible: boolean, canManage: boolean}} opts
 */
export async function mountReviews(root, { courseId, eligible, canManage }) {
  const render = () => mountReviews(root, { courseId, eligible, canManage });
  let data;
  try { data = await api('GET', `/api/courses/${courseId}/reviews`); } catch (err) { toast(err.message, 'error'); return; }
  const mine = data.items.find((r) => r.mine);
  root.innerHTML = `<div class="card">
    <h2 class="row">${icon('star', 20)} Reseñas <span class="muted small">${ratingText(data.average, data.count)}</span></h2>
    ${eligible ? form(mine) : ''}
    ${data.items.length ? `<ul class="review-list">${data.items.map((r) => item(r, canManage)).join('')}</ul>`
      : '<p class="muted">Este curso aún no tiene reseñas.</p>'}
  </div>`;

  const f = qs('#review-form', root);
  if (f) f.onsubmit = async (e) => {
    e.preventDefault();
    const checked = qs('input[name=rating]:checked', f);
    try {
      await api('PUT', `/api/courses/${courseId}/reviews/me`, { rating: checked ? Number(checked.value) : null, comment: f.comment.value });
      toast(mine ? 'Reseña actualizada' : '¡Gracias por tu reseña!'); render();
    } catch (err) { toast(err.message, 'error'); }
  };
  const del = qs('#review-delete', root);
  if (del) del.onclick = async () => {
    if (!(await confirmDialog('¿Eliminar tu reseña?'))) return;
    try { await api('DELETE', `/api/courses/${courseId}/reviews/me`); toast('Reseña eliminada'); render(); } catch (err) { toast(err.message, 'error'); }
  };
  qsa('[data-moderate]', root).forEach((b) => (b.onclick = async () => {
    if (!(await confirmDialog('¿Eliminar esta reseña? Esta acción es de moderación y no se puede deshacer.'))) return;
    try { await api('DELETE', `/api/reviews/${b.dataset.moderate}`); toast('Reseña eliminada'); render(); } catch (err) { toast(err.message, 'error'); }
  }));
}
