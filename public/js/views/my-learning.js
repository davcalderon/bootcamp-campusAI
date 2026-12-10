// Vista: viewMyLearning
import { api } from '../core/api.js';
import { $app } from '../core/dom.js';
import { CAT_ICON, DEFAULT_CAT_ICON, progressBar } from '../core/format.js';
import { esc } from '../core/html.js';
import { requireLogin } from '../core/session.js';
import { icon } from '../core/icons.js';

export async function viewMyLearning() {
  if (!requireLogin()) return;
  const courses = await api('GET', '/api/my/courses');
  const stage = (c) => {
    if (c.certificate) return `<span class="badge ok">${icon('award', 12)} Certificado</span>`;
    if (c.progress.finished && c.responsibilityStats.total) return `<span class="badge warn">Responsabilidades ${c.responsibilityStats.approved}/${c.responsibilityStats.total}</span>`;
    if (c.progress.finished) return '<span class="badge ok">Completado</span>';
    return c.progress.done ? '<span class="badge">En curso</span>' : '<span class="badge gray">Sin iniciar</span>';
  };
  const pendingResp = courses.filter((c) => c.progress.finished && !c.certificate && c.responsibilityStats.total);
  $app.innerHTML = `<h1>Mi aprendizaje</h1>
    ${pendingResp.length ? `<div class="banner warn" style="margin-bottom:20px"><span class="big">${icon('target', 28)}</span><div style="flex:1">
      <b>Tienes responsabilidades post-ruta por cumplir</b><div class="small">${pendingResp.map((c) => esc(c.title)).join(', ')}</div></div>
      <a class="btn" href="#/curso/${pendingResp[0].id}/responsabilidades">Ir a mis responsabilidades</a></div>` : ''}
    ${courses.length ? `<div class="stack">${courses.map((c) => `
      <div class="card row" style="align-items:center">
        <div class="course-banner" style="width:120px;height:80px;border-radius:10px;background:${esc(c.color)}"><span class="icon">${CAT_ICON[c.category] || DEFAULT_CAT_ICON}</span></div>
        <div style="flex:1;min-width:220px">
          <div class="row"><a href="#/curso/${c.id}"><h3 style="margin:0">${esc(c.title)}</h3></a>${stage(c)}</div>
          <div class="small muted">${esc(c.instructor_name)} · ${c.progress.done}/${c.progress.total} lecciones</div>
          <div style="max-width:420px;margin-top:6px">${progressBar(c.progress.percent)}</div>
        </div>
        <div class="row">
          ${c.certificate ? `<a class="btn ok" href="#/certificado/${c.certificate.code}">Ver certificado</a>`
            : c.progress.finished && c.responsibilityStats.total ? `<a class="btn" href="#/curso/${c.id}/responsabilidades">Responsabilidades</a>`
            : `<a class="btn" href="#/aprender/${c.id}/">${c.progress.done ? 'Continuar' : 'Empezar'}</a>`}
        </div>
      </div>`).join('')}</div>`
    : `<div class="empty"><div class="big">${icon('book', 40)}</div>Aún no estás inscrito en ningún curso.<p><a class="btn" href="#/">Explorar cursos</a></p></div>`}`;
}
