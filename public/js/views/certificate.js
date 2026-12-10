// Vista: viewCertificate, viewVerify
import { api } from '../core/api.js';
import { $app, qs, toast } from '../core/dom.js';
import { fmtDate, hours } from '../core/format.js';
import { esc } from '../core/html.js';
import { icon } from '../core/icons.js';

export async function viewCertificate(code) {
  const c = await api('GET', `/api/certificates/${encodeURIComponent(code)}`);
  const verifyUrl = `${location.origin}/#/certificado/${c.code}`;
  $app.innerHTML = `
    <div class="row no-print" style="margin-bottom:16px"><span class="badge ok">${icon('check', 12)} Certificado válido</span><span class="spacer"></span>
      <button class="btn ghost" id="copy">Copiar enlace</button><button class="btn" onclick="window.print()">Imprimir / Guardar PDF</button></div>
    <div class="certificate" style="--cert-color:${esc(c.color)}">
      <div class="brand"><span class="brand-mark">C</span><span>Campus<b>IA</b></span></div>
      <div class="kicker">Certificado de finalización</div>
      <p class="muted">Se otorga a</p>
      <div class="name">${esc(c.student_name)}</div>
      <p class="muted">por completar satisfactoriamente la ruta</p>
      <div class="course">${esc(c.course_title)}</div>
      <p class="muted">${hours(c.total_minutes)} de contenido${c.responsibilities_count ? ` y ${c.responsibilities_count} responsabilidades prácticas aprobadas` : ''}.</p>
      <div class="sig"><div><b>${esc(c.instructor_name)}</b><br>Instructor/a</div><div><b>${fmtDate(c.issued_at)}</b><br>Fecha de emisión</div></div>
      <div class="code">Código de verificación: <b>${esc(c.code)}</b><br>${esc(verifyUrl)}</div>
    </div>`;
  qs('#copy').onclick = () => navigator.clipboard.writeText(verifyUrl).then(() => toast('Enlace copiado'));
}
export function viewVerify() {
  $app.innerHTML = `<div class="auth-box card"><h2>Verificar certificado</h2><p class="muted">Ingresa el código que aparece en el certificado.</p>
    <form id="f" class="row" novalidate><input type="text" name="code" placeholder="CIA-XXXXXXXXXX" style="flex:1" required><button class="btn">Verificar</button></form></div>`;
  qs('#f').onsubmit = (e) => { e.preventDefault(); const c = e.target.code.value.trim(); if (c) location.hash = `#/certificado/${encodeURIComponent(c.toUpperCase())}`; };
}
