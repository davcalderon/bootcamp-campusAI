// Markdown mínimo y seguro: escapa TODO primero y luego aplica formato. Módulo puro (se prueba en Node).
import { esc } from './html.js';
import { icon } from './icons.js';

export function md(src) {
  const inline = (t) => t
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const lines = esc(src || '').split(/\r?\n/);
  let out = ''; let list = null; let code = false; let para = [];
  const flush = () => { if (para.length) { out += `<p>${inline(para.join(' '))}</p>`; para = []; } };
  const closeList = () => { if (list) { out += `</${list}>`; list = null; } };
  for (const line of lines) {
    if (line.trim().startsWith('```')) { flush(); closeList(); out += code ? '</code></pre>' : '<pre><code>'; code = !code; continue; }
    if (code) { out += line + '\n'; continue; }
    let m;
    if ((m = line.match(/^(#{1,3})\s+(.*)/))) { flush(); closeList(); const n = m[1].length; out += `<h${n}>${inline(m[2])}</h${n}>`; continue; }
    if ((m = line.match(/^\s*[-*]\s+(.*)/))) { flush(); if (list !== 'ul') { closeList(); out += '<ul>'; list = 'ul'; } out += `<li>${inline(m[1])}</li>`; continue; }
    if ((m = line.match(/^\s*\d+\.\s+(.*)/))) { flush(); if (list !== 'ol') { closeList(); out += '<ol>'; list = 'ol'; } out += `<li>${inline(m[1])}</li>`; continue; }
    if ((m = line.match(/^&gt;\s?(.*)/))) { flush(); closeList(); out += `<blockquote>${inline(m[1])}</blockquote>`; continue; }
    if (!line.trim()) { flush(); closeList(); continue; }
    closeList(); para.push(line);
  }
  flush(); closeList(); if (code) out += '</code></pre>';
  return out;
}
export function videoEmbed(url) {
  if (!url) return '';
  let m;
  if ((m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/))) {
    return `<div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" allowfullscreen title="Video"></iframe></div>`;
  }
  if ((m = url.match(/vimeo\.com\/(\d+)/))) {
    return `<div class="video-wrap"><iframe src="https://player.vimeo.com/video/${m[1]}" allowfullscreen title="Video"></iframe></div>`;
  }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) return `<div class="video-wrap"><video src="${esc(url)}" controls></video></div>`;
  return `<p><a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener">Abrir video ${icon('external', 14)}</a></p>`;
}
