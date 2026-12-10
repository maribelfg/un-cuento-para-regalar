// Los enlaces a la web de la escuela. Todo el que alguien puede pulsar dice de dónde viene (utm_source, utm_medium y
// utm_campaign) y va a /es o a /adviento, nunca a la raíz, que acaba en la versión en inglés. Las direcciones que
// solo identifican (canonical, og:url, datos estructurados) y llms.txt no llevan esa marca.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, llmsTxt, jsonLd, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const esWeb = (u) => /^(https?:\/\/)?([\w-]+\.)*cardanschool\.com(?![\w.-])/.test(u);
const validas = (medios) => medios.flatMap((m) => [L.conUtm(L.WEB_ES, m), L.conUtm(L.ADVIENTO, m), L.conUtm(L.TEMARIO, m)]);
// El pie del cuento, en HTML (en el cuento y, como código, en AGENTS.md): su enlace lleva la marca «cuento».
const PIE_CUENTO = `Hecho con Un cuento para regalar · Cardan School · <a href="${L.conUtm(L.WEB_ES, 'cuento').replace(/&/g, '&amp;')}">www.cardanschool.com</a>`;

// En un texto en Markdown: cada enlace a la web tiene que ser uno de los previstos para ese archivo, y fuera de los
// enlaces no puede quedar el dominio suelto (GitHub y muchos lectores lo convierten en un enlace sin marca). El pie
// del cuento, escrito en HTML, cuenta como enlace con su marca.
function faltas(md, medios) {
  const out = [], re = /\[([^\]]*)\]\(([^)\s]+)\)/g;
  const sinPie = md.split(PIE_CUENTO).join('');
  for (const [, , url] of sinPie.matchAll(re)) if (esWeb(url) && !validas(medios).includes(url)) out.push(`enlace sin su marca de origen: ${url}`);
  const resto = sinPie.replace(re, (todo, _t, url) => (esWeb(url) ? '' : todo));
  for (const m of resto.match(/\S*cardanschool\.com\S*/g) || []) out.push(`dirección fuera de un enlace: ${m}`);
  return out;
}

test('conUtm: añade la marca de origen, solo a /es y a /adviento, y solo con un medio conocido', () => {
  assert.equal(L.conUtm(L.WEB_ES, 'readme'), 'https://www.cardanschool.com/es?utm_source=un-cuento-para-regalar&utm_medium=readme&utm_campaign=adviento-2026');
  assert.equal(L.conUtm(L.ADVIENTO, 'asistente'), 'https://www.cardanschool.com/adviento?utm_source=un-cuento-para-regalar&utm_medium=asistente&utm_campaign=adviento-2026');
  assert.deepEqual(L.UTM_MEDIOS, ['readme', 'pagina', 'asistente', 'cuento']);
  assert.equal(L.conUtm(L.TEMARIO, 'asistente'), 'https://www.cardanschool.com/es/full-path-landing?utm_source=un-cuento-para-regalar&utm_medium=asistente&utm_campaign=adviento-2026#temario');
  assert.equal(L.UTM_ORIGEN, JSON.parse(rd('package.json')).name, 'el origen es el nombre del repo');
  assert.throws(() => L.conUtm(L.WEB_ES, 'correo'), /Medio desconocido/);
  assert.throws(() => L.conUtm(L.WEB, 'readme'), /no con/, 'la raíz acaba en la versión en inglés');
});

test('el comprobador caza un enlace sin marca, con otro medio, a la raíz y una dirección suelta', () => {
  const bien = `[Cardan School](${L.conUtm(L.WEB_ES, 'readme')}) y [www.cardanschool.com/adviento](${L.conUtm(L.ADVIENTO, 'readme')})`;
  assert.deepEqual(faltas(bien, ['readme']), []);
  assert.equal(faltas('[Cardan School](https://www.cardanschool.com)', ['readme']).length, 1);
  assert.equal(faltas('[Cardan School](https://www.cardanschool.com/es)', ['readme']).length, 1);
  assert.equal(faltas(bien, ['cuento']).length, 2, 'el medio es el del archivo');
  assert.equal(faltas('Más en www.cardanschool.com/adviento.', ['readme']).length, 1);
  assert.deepEqual(faltas(`Pie: ${PIE_CUENTO}`, []), [], 'el pie del cuento, con su marca, vale');
  assert.equal(faltas(PIE_CUENTO.replace('utm_medium=cuento', 'utm_medium=otro'), []).length, 1, 'el pie con otra marca, no');
});

test('README y AGENTS.md: cada enlace a la web lleva la marca de su sitio, y el pie del cuento la suya', () => {
  const MEDIOS = { 'README.md': ['readme'], 'AGENTS.md': ['asistente'] };
  for (const f of fs.readdirSync(root).filter((x) => x.endsWith('.md') && x !== 'CLAUDE.md')) assert.deepEqual(faltas(rd(f), MEDIOS[f] || []), [], f);
  const urls = (f) => [...rd(f).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter(esWeb);
  assert.deepEqual([...new Set(urls('README.md'))].sort(), [L.conUtm(L.ADVIENTO, 'readme'), L.conUtm(L.WEB_ES, 'readme')]);
  const a = rd('AGENTS.md');
  assert.ok(a.replace(/\s+/g, ' ').includes(`\`${PIE_CUENTO}\``), 'AGENTS.md da el pie del cuento tal cual, con su enlace');
  assert.deepEqual(urls('AGENTS.md'), [L.conUtm(L.TEMARIO, 'asistente'), L.conUtm(L.ADVIENTO, 'asistente'), L.conUtm(L.ADVIENTO, 'asistente'), L.conUtm(L.TEMARIO, 'asistente')]);
  assert.ok(a.replace(/\s+/g, ' ').includes('Los enlaces van enteros, como están aquí'), 'el asistente no recorta el enlace');
  // El cuento de ejemplo: su único enlace es el del pie
  const c = rd('ejemplo/cuento.html');
  assert.ok(c.includes(PIE_CUENTO));
  assert.deepEqual([...c.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')), [L.conUtm(L.WEB_ES, 'cuento')]);
});

test('la página: todo enlace a la web lleva la marca «pagina»', () => {
  const html = buildPage();
  const hrefs = [...html.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).filter(esWeb);
  // Logo, cabecera, pie y calendario
  assert.equal(hrefs.length, 4, `la página tiene ${hrefs.length} enlaces a la web`);
  for (const u of hrefs) assert.ok(validas(['pagina']).includes(u), `enlace sin su marca de origen: ${u}`);
  for (const f of ['src/app/shell.html', 'src/app/pagina.js']) assert.doesNotMatch(rd(f), /https?:\/\/[\w.]*cardanschool\.com/, `${f} escribe una dirección de la web a mano`);
  const fuera = html.replace(/<script type="application\/ld\+json">.+?<\/script>/s, '').match(/https?:\/\/www\.cardanschool\.com[^\s"'<>)`]*/g) || [];
  for (const u of fuera) assert.match(u.replace(/&amp;/g, '&'), /^https:\/\/www\.cardanschool\.com(\/(es|adviento)\?utm_source=.+)?$/, `dirección de la web sin marca en la página: ${u}`);
  assert.equal(fuera.filter((u) => u === L.WEB).length, 1, 'la raíz solo aparece una vez, como constante');
});

test('lo que identifica no lleva marca: canonical, og:url, imágenes, datos estructurados y llms.txt', () => {
  const html = buildPage();
  for (const re of [/<link rel="canonical" href="([^"]+)">/, /<meta property="og:url" content="([^"]+)">/, /<meta property="og:image" content="([^"]+)">/,
    /<meta name="twitter:image" content="([^"]+)">/]) { const m = re.exec(html); assert.ok(m && !m[1].includes('utm_') && !m[1].includes('?'), String(re)); }
  const ld = JSON.stringify(jsonLd());
  assert.ok(!ld.includes('utm_'), 'los datos estructurados no llevan marca de origen');
  assert.ok(!llmsTxt().includes('utm_') && !rd('docs/llms.txt').includes('utm_'), 'llms.txt no lleva marca de origen');
  const enLlms = llmsTxt().match(/https:\/\/www\.cardanschool\.com[^\s)]*/g) || [];
  assert.ok(enLlms.length >= 2);
  for (const u of enLlms) assert.ok([L.WEB_ES, L.ADVIENTO].includes(u), `llms.txt: ${u}`);
  for (const u of ld.match(/https:\/\/www\.cardanschool\.com[^"]*/g) || []) assert.ok([L.WEB, `${L.WEB}/#organizacion`, L.ADVIENTO].includes(u), `JSON-LD: ${u}`);
  assert.doesNotMatch(rd('package.json'), /cardanschool\.com/);
});
