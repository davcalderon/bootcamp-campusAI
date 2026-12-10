/** El renderizador de markdown del frontend es un módulo puro: se prueba en Node. */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { md, videoEmbed } from '../../public/js/core/markdown.js';

describe('markdown seguro', () => {
  it('escapa HTML (sin XSS)', () => {
    const html = md('<img src=x onerror=alert(1)> **hola**');
    assert.ok(!html.includes('<img'));
    assert.match(html, /&lt;img/);
    assert.match(html, /<strong>hola<\/strong>/);
  });
  it('solo convierte enlaces http(s)', () => {
    assert.match(md('[ok](https://a.com)'), /<a href="https:\/\/a.com"/);
    assert.ok(!md('[x](javascript:alert(1))').includes('<a '));
  });
  it('títulos, listas y código', () => {
    const html = md('# T\n- a\n- b\n```\n<b>\n```');
    assert.match(html, /<h1>T<\/h1><ul><li>a<\/li><li>b<\/li><\/ul><pre><code>&lt;b&gt;/);
  });
  it('videoEmbed reconoce YouTube y escapa URLs desconocidas', () => {
    assert.match(videoEmbed('https://www.youtube.com/watch?v=abcdef12345'), /youtube-nocookie\.com\/embed\/abcdef12345/);
    assert.ok(!videoEmbed('https://x.com/"><script>').includes('<script>'));
  });
});
