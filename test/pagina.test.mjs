// La página publicada es la que sale de src/ y del README; no llama a nada de fuera; lleva la frase y el crédito; y
// el cuento que se lee en ella es, byte a byte, el de ejemplo/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, queSale, reglas, ejemplo, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const texto = (html) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const sinMarcas = (md) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^\|[-| ]+\|$/gm, '').replace(/^- /gm, '')
  .replace(/\*\*|`|\|/g, ' ').replace(/\s+/g, ' ').trim();

test('docs/index.html está al día con src/ y el README (si falla: npm run build)', () => {
  assert.equal(rd('docs', 'index.html'), buildPage());
});

test('el cuento que se lee en la página es el de ejemplo/cuento.html, sin tocar', () => {
  assert.equal(L.EJEMPLO, 'ejemplo.html');
  assert.equal(rd('docs', L.EJEMPLO), rd('ejemplo', 'cuento.html'), 'docs/ejemplo.html: npm run build');
  assert.equal(ejemplo(), rd('ejemplo', 'cuento.html'));
  const html = buildPage();
  assert.match(html, /<iframe class="ejemplo" src="ejemplo\.html" title="[^"]+"><\/iframe>/, 'se lee dentro de la página');
  assert.ok(html.includes('<a href="ejemplo.html">Ábrelo a pantalla completa</a>'), 'y se puede abrir aparte');
  assert.equal((html.match(/<iframe/g) || []).length, 1);
});

test('la página no carga nada de fuera: solo el cuento, que está a su lado, y enlaces a la escuela y a sus repos', () => {
  const html = buildPage();
  assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(/.test(html), 'sin llamadas de red');
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)="(https?:)?\/\//i.test(html.replace(/<link rel="canonical"[^>]*>/, '')), 'nada se carga desde fuera');
  assert.ok(!/url\(\s*["']?https?:/i.test(html), 'el CSS no carga nada de fuera');
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(html), 'no guarda nada');
  const cargas = [...html.matchAll(/<(?:script|img|iframe|link)[^>]*?\s(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'));
  assert.deepEqual(cargas, [L.PAGINA, L.EJEMPLO], 'el canonical (no se carga) y el cuento');
  const permitidas = [L.PAGINA, L.REPO, L.WEB, L.BUILDER_RECAP, L.PLATON, 'https://schema.org'];
  for (const u of html.match(/https?:\/\/[^\s"'<>)`»]+/g) || []) assert.ok(permitidas.some((p) => u.startsWith(p)), `dirección no prevista: ${u}`);
  for (const f of ['logica.js', 'pagina.js']) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(rd('src', 'app', f)), `${f} no usa HTML ni evalúa texto`);
  }
});

test('la página lleva la frase tal cual, con su botón de copiar, qué sale y el crédito de la escuela', () => {
  const html = buildPage(), t = texto(html);
  for (const f of ['AGENTS.md', 'README.md']) assert.ok(rd(f).includes(L.FRASE), `${f} lleva la frase`);
  assert.ok(html.includes(`<code id="frase-empezar">${L.FRASE}</code>`) && html.includes('data-copiar="frase-empezar"'));
  const filas = queSale().split('\n').slice(2);
  assert.equal(filas.length, 4, 'la tabla de «Qué sale» del README tiene cuatro filas');
  assert.equal(reglas().split('\n').filter((l) => l.startsWith('- ')).length, 4);
  for (const md of [filas.join('\n'), reglas()]) assert.ok(t.includes(sinMarcas(md)), `falta en la página: ${sinMarcas(md).slice(0, 60)}…`);
  const pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.match(pie, /Hecho con Un cuento para regalar · Cardan School · <a href="[^"]+">www\.cardanschool\.com<\/a>/, 'el crédito, como en el cuento');
  assert.ok(html.includes('alt="Cardan School · Your AI-native school"'), 'el lockup de la escuela en la cabecera');
  assert.ok(html.includes(`<a href="${L.REPO}">`), 'enlaza el repo');
});
